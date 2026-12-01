import { Router } from "express";
import { Types } from "mongoose";
import { authenticatedUserId, isAdminUser, requireAuthentication } from "../middleware/auth.js";
import { ApiError } from "../lib/api-error.js";
import { paginationSchema } from "../lib/pagination.js";
import { ItemModel } from "../models/item.js";
import { OrderModel, type OrderLine, type OrderStatus } from "../models/order.js";
import {
  createOrderSchema,
  objectIdSchema,
  updateOrderSchema,
  type orderLineRequestSchema,
} from "../schemas/api.js";
import { z } from "zod";

const router = Router();

const allowedTransitions: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

type OrderLineRequest = z.infer<typeof orderLineRequestSchema>;

async function buildOrderLines(inputs: OrderLineRequest[]): Promise<OrderLine[]> {
  const requestedIds = inputs.map(({ itemId }) => itemId);
  if (new Set(requestedIds).size !== requestedIds.length) {
    throw new ApiError(400, "Each item may only appear once; set its quantity instead.");
  }

  const items = await ItemModel.find({ _id: { $in: requestedIds } }).lean().exec();
  const itemsById = new Map(items.map((item) => [String(item._id), item]));

  if (itemsById.size !== requestedIds.length) {
    throw new ApiError(400, "One or more requested items do not exist.");
  }

  const lines = inputs.map(({ itemId, quantity }) => {
    const item = itemsById.get(itemId);
    if (!item) {
      throw new ApiError(400, "One or more requested items do not exist.");
    }

    const lineTotalInPaise = item.priceInPaise * quantity;
    if (!Number.isSafeInteger(lineTotalInPaise)) {
      throw new ApiError(400, "Order total is outside the supported range.");
    }

    return {
      itemId: new Types.ObjectId(itemId),
      name: item.name,
      slug: item.slug,
      unitPriceInPaise: item.priceInPaise,
      quantity,
      lineTotalInPaise,
    };
  });

  const subtotalInPaise = lines.reduce((total, line) => total + line.lineTotalInPaise, 0);
  if (!Number.isSafeInteger(subtotalInPaise)) {
    throw new ApiError(400, "Order total is outside the supported range.");
  }

  return lines;
}

function calculateSubtotal(lines: OrderLine[]): number {
  return lines.reduce((total, line) => total + line.lineTotalInPaise, 0);
}

router.use(requireAuthentication);

router.get("/", async (request, response) => {
  const userId = authenticatedUserId(response);
  const isAdmin = await isAdminUser(userId);
  const { limit, offset } = paginationSchema.parse(request.query);
  const filter = isAdmin ? {} : { userId };
  const [orders, total] = await Promise.all([
    OrderModel.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).lean().exec(),
    OrderModel.countDocuments(filter).exec(),
  ]);

  response.json({ data: orders, pagination: { limit, offset, total } });
});

router.post("/", async (request, response) => {
  const userId = authenticatedUserId(response);
  const orderInput = createOrderSchema.parse(request.body);
  const items = await buildOrderLines(orderInput.items);
  const order = await OrderModel.create({
    userId,
    items,
    shippingAddress: orderInput.shippingAddress,
    subtotalInPaise: calculateSubtotal(items),
    currency: "INR",
    status: "pending",
  });

  response.status(201).json({ data: order });
});

router.get("/:orderId", async (request, response) => {
  const userId = authenticatedUserId(response);
  const orderId = objectIdSchema.parse(request.params.orderId);
  const ownedOrder = await OrderModel.findOne({ _id: orderId, userId }).lean().exec();

  if (ownedOrder) {
    response.json({ data: ownedOrder });
    return;
  }

  if (!(await isAdminUser(userId))) {
    throw new ApiError(404, "Order not found.");
  }

  const order = await OrderModel.findById(orderId).lean().exec();
  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  response.json({ data: order });
});

router.patch("/:orderId", async (request, response) => {
  const userId = authenticatedUserId(response);
  const orderId = objectIdSchema.parse(request.params.orderId);
  const updates = updateOrderSchema.parse(request.body);
  const isAdmin = await isAdminUser(userId);
  const order = await OrderModel.findOne(isAdmin ? { _id: orderId } : { _id: orderId, userId }).exec();

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  if (!isAdmin && order.status !== "pending") {
    throw new ApiError(409, "Only pending orders can be updated.");
  }

  if (!isAdmin && updates.status !== undefined) {
    throw new ApiError(403, "Only administrators can change an order's status.");
  }

  if (
    updates.status !== undefined &&
    updates.status !== order.status &&
    !allowedTransitions[order.status].includes(updates.status)
  ) {
    throw new ApiError(409, `Cannot change order status from ${order.status} to ${updates.status}.`);
  }

  if (updates.items) {
    order.items = await buildOrderLines(updates.items);
    order.subtotalInPaise = calculateSubtotal(order.items);
  }
  if (updates.shippingAddress) {
    order.shippingAddress = updates.shippingAddress;
  }
  if (updates.status) {
    order.status = updates.status;
  }

  await order.save();
  response.json({ data: order });
});

router.post("/:orderId/cancel", async (request, response) => {
  const userId = authenticatedUserId(response);
  const orderId = objectIdSchema.parse(request.params.orderId);
  const isAdmin = await isAdminUser(userId);
  const update = { $set: { status: "cancelled" as const } };
  const options = { new: true, runValidators: true };
  const order = isAdmin
    ? await OrderModel.findOneAndUpdate(
      { _id: orderId, status: { $in: ["pending", "confirmed", "processing"] } },
      update,
      options,
    ).exec()
    : await OrderModel.findOneAndUpdate(
      { _id: orderId, userId, status: "pending" },
      update,
      options,
    ).exec();

  if (order) {
    response.json({ data: order });
    return;
  }

  const visibleOrder = isAdmin
    ? await OrderModel.findById(orderId).select({ _id: 1 }).lean().exec()
    : await OrderModel.findOne({ _id: orderId, userId }).select({ _id: 1 }).lean().exec();
  if (!visibleOrder) {
    throw new ApiError(404, "Order not found.");
  }

  throw new ApiError(409, "This order can no longer be cancelled.");
});

export default router;
