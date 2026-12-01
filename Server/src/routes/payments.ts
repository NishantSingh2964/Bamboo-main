import { Router } from "express";
import type { RequestHandler } from "express";
import { Types } from "mongoose";
import Stripe from "stripe";
import { sendOrderReceipt } from "../config/email.js";
import { ApiError } from "../lib/api-error.js";
import { CustomerProfileModel } from "../models/customer-profile.js";
import { ItemModel } from "../models/item.js";
import { OrderModel, type OrderLine, type OrderRecord } from "../models/order.js";
import { createCheckoutSessionSchema, objectIdSchema } from "../schemas/api.js";
import { authenticatedUserId, requireAuthentication } from "../middleware/auth.js";

const router = Router();
let stripeClient: Stripe | null = null;

function getReceiptErrorDetails(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown email error";
  const sanitizedMessage = [process.env.SMTP_PASS, process.env.SMTP_USER]
    .filter((credential): credential is string => Boolean(credential))
    .reduce((current, credential) => current.split(credential).join("[redacted]"), message)
    .slice(0, 500);
  const details: {
    errorName: string;
    message: string;
    code?: string;
    responseCode?: number;
    command?: string;
  } = {
    errorName: error instanceof Error ? error.name : "UnknownError",
    message: sanitizedMessage,
  };

  if (typeof error === "object" && error !== null) {
    if ("code" in error && typeof error.code === "string") details.code = error.code;
    if ("responseCode" in error && typeof error.responseCode === "number") {
      details.responseCode = error.responseCode;
    }
    if ("command" in error && typeof error.command === "string") details.command = error.command;
  }

  return details;
}

function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new ApiError(503, "Stripe payments are not configured.");
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey);
  }
  return stripeClient;
}

function getWebhookSecret(): string | null {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() ||
    process.env.STRIPE_WEBHOOK_SECRE?.trim() ||
    null;
}

function getStorefrontOrigin(): string {
  return (process.env.CLIENT_ORIGIN ?? "http://localhost:3000").split(",")[0].trim().replace(/\/+$/, "");
}

async function buildOrderLines(
  inputs: Array<{ slug: string; quantity: number }>,
): Promise<OrderLine[]> {
  const slugs = inputs.map(({ slug }) => slug);
  if (new Set(slugs).size !== slugs.length) {
    throw new ApiError(400, "Each product may only appear once; set its quantity instead.");
  }

  const products = await ItemModel.find({
    slug: { $in: slugs },
    isPublished: { $ne: false },
  }).lean().exec();
  const productsBySlug = new Map(products.map((product) => [product.slug, product]));
  if (productsBySlug.size !== slugs.length) {
    throw new ApiError(400, "One or more requested products are unavailable.");
  }

  const lines = inputs.map(({ slug, quantity }) => {
    const product = productsBySlug.get(slug);
    if (!product) {
      throw new ApiError(400, "One or more requested products are unavailable.");
    }

    const lineTotalInPaise = product.priceInPaise * quantity;
    if (!Number.isSafeInteger(lineTotalInPaise)) {
      throw new ApiError(400, "Order total is outside the supported range.");
    }

    return {
      itemId: new Types.ObjectId(product._id),
      name: product.name,
      slug: product.slug,
      unitPriceInPaise: product.priceInPaise,
      quantity,
      lineTotalInPaise,
    };
  });

  const subtotal = lines.reduce((total, line) => total + line.lineTotalInPaise, 0);
  if (!Number.isSafeInteger(subtotal)) {
    throw new ApiError(400, "Order total is outside the supported range.");
  }
  if (subtotal < 50) {
    throw new ApiError(400, "The order total must be at least ₹0.50 to use Stripe Checkout.");
  }

  return lines;
}

type CheckoutSession = Stripe.Checkout.Session;

async function getOrderForSession(session: CheckoutSession, requiredUserId?: string) {
  const metadataOrderId = session.metadata?.orderId;
  const metadataUserId = session.metadata?.userId;
  if (!metadataOrderId || !metadataUserId) {
    throw new ApiError(400, "Stripe session is missing its order reference.");
  }

  const orderId = objectIdSchema.parse(metadataOrderId);
  const order = await OrderModel.findById(orderId).lean().exec();
  if (
    !order ||
    order.userId !== metadataUserId ||
    (requiredUserId !== undefined && order.userId !== requiredUserId)
  ) {
    throw new ApiError(404, "Checkout session not found.");
  }
  if (
    session.currency?.toLowerCase() !== order.currency.toLowerCase() ||
    session.amount_total !== order.subtotalInPaise ||
    (order.stripeCheckoutSessionId && order.stripeCheckoutSessionId !== session.id)
  ) {
    throw new ApiError(409, "Stripe session does not match the saved order.");
  }

  return order;
}

async function sendReceiptOnce(orderId: Types.ObjectId): Promise<void> {
  const now = new Date();
  const staleClaim = new Date(now.getTime() - 10 * 60 * 1000);
  const order = await OrderModel.findOneAndUpdate(
    {
      _id: orderId,
      paymentStatus: "paid",
      $or: [
        { receiptEmailStatus: { $in: ["pending", "failed"] } },
        { receiptEmailStatus: "sending", receiptEmailClaimedAt: { $lt: staleClaim } },
      ],
    },
    { $set: { receiptEmailStatus: "sending", receiptEmailClaimedAt: now } },
    { returnDocument: "after" },
  ).exec();

  if (!order) return;

  try {
    await sendOrderReceipt(order);
    const result = await OrderModel.updateOne(
      { _id: orderId, receiptEmailStatus: "sending", receiptEmailClaimedAt: now },
      {
        $set: { receiptEmailStatus: "sent", receiptEmailSentAt: new Date() },
        $unset: { receiptEmailClaimedAt: 1 },
      },
    ).exec();
    if (result.matchedCount !== 1) {
      throw new Error("Receipt email status could not be saved.");
    }
  } catch (error: unknown) {
    await OrderModel.updateOne(
      { _id: orderId, receiptEmailStatus: "sending", receiptEmailClaimedAt: now },
      {
        $set: { receiptEmailStatus: "failed" },
        $unset: { receiptEmailClaimedAt: 1 },
      },
    ).exec();
    throw error;
  }
}

async function markSessionPaid(session: CheckoutSession, retryEmail: boolean): Promise<OrderRecord & { _id: Types.ObjectId }> {
  if (session.payment_status !== "paid") {
    throw new ApiError(409, "Stripe has not confirmed payment for this session.");
  }

  const order = await getOrderForSession(session);
  const paymentIntentId = typeof session.payment_intent === "string"
    ? session.payment_intent
    : session.payment_intent?.id ?? null;
  const updatedOrder = await OrderModel.findOneAndUpdate(
    {
      _id: order._id,
      userId: order.userId,
      stripeCheckoutSessionId: { $in: [null, session.id] },
      paymentStatus: { $ne: "paid" },
    },
    {
      $set: {
        stripeCheckoutSessionId: session.id,
        stripePaymentIntentId: paymentIntentId,
        paymentStatus: "paid",
        paidAt: new Date(),
        status: "confirmed",
      },
    },
    { returnDocument: "after" },
  ).lean().exec();
  const paidOrder = updatedOrder ?? await OrderModel.findOne({
    _id: order._id,
    userId: order.userId,
    stripeCheckoutSessionId: session.id,
    paymentStatus: "paid",
  }).lean().exec();

  if (!paidOrder) {
    throw new ApiError(409, "The order could not be marked as paid.");
  }

  await CustomerProfileModel.findOneAndUpdate(
    { userId: paidOrder.userId },
    { $set: { shippingAddress: paidOrder.shippingAddress } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  ).exec();

  try {
    await sendReceiptOnce(paidOrder._id);
  } catch (error: unknown) {
    console.error("Payment receipt email could not be sent", {
      orderId: String(paidOrder._id),
      ...getReceiptErrorDetails(error),
    });
    if (retryEmail) throw error;
  }

  return paidOrder;
}

async function markSessionUnpaid(
  session: CheckoutSession,
  paymentStatus: "failed" | "expired",
): Promise<void> {
  const metadataOrderId = session.metadata?.orderId;
  const metadataUserId = session.metadata?.userId;
  if (!metadataOrderId || !metadataUserId || !Types.ObjectId.isValid(metadataOrderId)) return;

  await OrderModel.updateOne(
    {
      _id: metadataOrderId,
      userId: metadataUserId,
      stripeCheckoutSessionId: { $in: [null, session.id] },
      paymentStatus: { $ne: "paid" },
    },
    { $set: { stripeCheckoutSessionId: session.id, paymentStatus } },
  ).exec();
}

export async function closeUnpaidCheckoutSession(sessionId: string): Promise<"paid" | "expired"> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status === "paid") {
    await markSessionPaid(session, false);
    return "paid";
  }
  if (session.status === "open") {
    const expiredSession = await stripe.checkout.sessions.expire(session.id);
    await markSessionUnpaid(expiredSession, "expired");
    return "expired";
  }
  if (session.status === "expired") {
    await markSessionUnpaid(session, "expired");
    return "expired";
  }

  throw new ApiError(409, "This payment is still processing and cannot be cancelled yet.");
}

async function expirePreviousSessions(userId: string, stripe: Stripe): Promise<void> {
  const previousOrders = await OrderModel.find({
    userId,
    paymentStatus: "unpaid",
    stripeCheckoutSessionId: { $type: "string" },
  }).lean().exec();

  for (const order of previousOrders) {
    if (!order.stripeCheckoutSessionId) continue;
    const result = await closeUnpaidCheckoutSession(order.stripeCheckoutSessionId);
    if (result === "paid") {
      throw new ApiError(409, "A previous checkout has already been paid. Check your order history.");
    }
  }
}

router.use(requireAuthentication);

router.post("/checkout-session", async (request, response) => {
  const userId = authenticatedUserId(response);
  const checkoutInput = createCheckoutSessionSchema.parse(request.body);
  const orderLines = await buildOrderLines(checkoutInput.items);
  const subtotalInPaise = orderLines.reduce((total, line) => total + line.lineTotalInPaise, 0);
  const stripe = getStripe();
  await expirePreviousSessions(userId, stripe);

  await CustomerProfileModel.findOneAndUpdate(
    { userId },
    { $set: { shippingAddress: checkoutInput.shippingAddress } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  ).exec();

  const order = await OrderModel.create({
    userId,
    items: orderLines,
    shippingAddress: checkoutInput.shippingAddress,
    subtotalInPaise,
    currency: "INR",
    status: "pending",
    paymentStatus: "unpaid",
    stripeCheckoutSessionId: null,
    stripePaymentIntentId: null,
    paidAt: null,
    receiptEmailStatus: "pending",
    receiptEmailClaimedAt: null,
    receiptEmailSentAt: null,
  });

  let session: CheckoutSession;
  try {
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: checkoutInput.shippingAddress.email,
      client_reference_id: String(order._id),
      line_items: orderLines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "inr",
          unit_amount: line.unitPriceInPaise,
          product_data: {
            name: line.name,
            metadata: { slug: line.slug },
          },
        },
      })),
      metadata: { orderId: String(order._id), userId },
      success_url: `${getStorefrontOrigin()}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getStorefrontOrigin()}/checkout?payment=cancelled`,
    });
  } catch (error: unknown) {
    await OrderModel.deleteOne({ _id: order._id }).exec();
    throw error;
  }

  if (!session.url) {
    await stripe.checkout.sessions.expire(session.id);
    await OrderModel.deleteOne({ _id: order._id }).exec();
    throw new ApiError(502, "Stripe did not return a checkout URL.");
  }

  await OrderModel.updateOne(
    { _id: order._id },
    { $set: { stripeCheckoutSessionId: session.id } },
  ).exec();

  response.status(201).json({
    data: {
      url: session.url,
      sessionId: session.id,
      orderId: String(order._id),
      subtotalInPaise,
    },
  });
});

router.get("/checkout-session/:sessionId", async (request, response) => {
  const userId = authenticatedUserId(response);
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(request.params.sessionId)) {
    throw new ApiError(400, "Invalid Stripe checkout session ID.");
  }
  const session = await getStripe().checkout.sessions.retrieve(request.params.sessionId);
  await getOrderForSession(session, userId);

  if (session.payment_status === "paid") {
    await markSessionPaid(session, false);
  } else if (session.status === "expired") {
    await markSessionUnpaid(session, "expired");
  }

  const order = await OrderModel.findOne({
    stripeCheckoutSessionId: session.id,
    userId,
  }).select({
    _id: 1,
    paymentStatus: 1,
    receiptEmailStatus: 1,
    status: 1,
    subtotalInPaise: 1,
  }).lean().exec();

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  response.json({
    data: {
      orderId: String(order._id),
      paymentStatus: order.paymentStatus ?? "unpaid",
      receiptEmailStatus: order.receiptEmailStatus ?? "pending",
      status: order.status,
      subtotalInPaise: order.subtotalInPaise,
    },
  });
});

export const stripeWebhookHandler: RequestHandler = async (request, response) => {
  const signature = request.get("stripe-signature");
  const webhookSecret = getWebhookSecret();
  if (!webhookSecret) {
    response.status(503).send("Stripe webhook is not configured.");
    return;
  }
  if (!signature) {
    response.status(400).send("Missing Stripe signature.");
    return;
  }

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(request.body as Buffer, signature, webhookSecret);
  } catch {
    response.status(400).send("Invalid Stripe webhook signature.");
    return;
  }

  switch (event.type) {
    case "checkout.session.completed":
      if (event.data.object.payment_status === "paid") {
        await markSessionPaid(event.data.object, true);
      }
      break;
    case "checkout.session.async_payment_succeeded":
      await markSessionPaid(event.data.object, true);
      break;
    case "checkout.session.async_payment_failed":
      await markSessionUnpaid(event.data.object, "failed");
      break;
    case "checkout.session.expired":
      await markSessionUnpaid(event.data.object, "expired");
      break;
  }

  response.json({ received: true });
};

export default router;
