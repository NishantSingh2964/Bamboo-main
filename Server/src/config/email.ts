import nodemailer, { type Transporter } from "nodemailer";
import { Types } from "mongoose";
import type { OrderRecord } from "../models/order.js";

type ReceiptOrder = Pick<OrderRecord, "items" | "shippingAddress" | "subtotalInPaise"> & {
  _id: Types.ObjectId;
};

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT ?? 587);

  if (!user || !pass) {
    throw new Error("SMTP_USER and SMTP_PASS are required to send payment receipts.");
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid TCP port.");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST?.trim() || "smtp-relay.brevo.com",
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return transporter;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

export async function sendOrderReceipt(order: ReceiptOrder): Promise<void> {
  const sender = process.env.SENDER_EMAIL?.trim() || process.env.SMTP_USER?.trim();
  if (!sender) {
    throw new Error("SENDER_EMAIL or SMTP_USER is required to send payment receipts.");
  }

  const orderNumber = String(order._id).slice(-8).toUpperCase();
  const itemRows = order.items.map((item) => {
    const lineTotal = `₹${(item.lineTotalInPaise / 100).toLocaleString("en-IN")}`;
    return `<tr><td style="padding:8px 0">${escapeHtml(item.name)} × ${item.quantity}</td><td style="padding:8px 0;text-align:right">${lineTotal}</td></tr>`;
  }).join("");
  const address = [
    order.shippingAddress.addressLine1,
    order.shippingAddress.addressLine2,
    order.shippingAddress.city,
    order.shippingAddress.state,
    order.shippingAddress.postalCode,
    order.shippingAddress.country,
  ].filter(Boolean).join(", ");

  await getTransporter().sendMail({
    from: { name: "Bamboo Store", address: sender },
    to: order.shippingAddress.email,
    subject: `Payment confirmed — order #${orderNumber}`,
    text: [
      `Hello ${order.shippingAddress.fullName},`,
      "",
      `Your payment for order #${orderNumber} was successful.`,
      ...order.items.map((item) => `${item.name} × ${item.quantity}: ₹${(item.lineTotalInPaise / 100).toLocaleString("en-IN")}`),
      `Items subtotal: ₹${(order.subtotalInPaise / 100).toLocaleString("en-IN")}`,
      "",
      `Delivery address: ${address}`,
      "",
      "Thank you for choosing Bamboo.",
    ].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#26372b;max-width:600px;margin:0 auto"><h1 style="font-size:24px">Payment confirmed</h1><p>Hello ${escapeHtml(order.shippingAddress.fullName)}, your payment was successful.</p><p>Order <strong>#${orderNumber}</strong></p><table style="width:100%;border-collapse:collapse">${itemRows}<tr><td style="border-top:1px solid #ddd;padding-top:12px"><strong>Items subtotal</strong></td><td style="border-top:1px solid #ddd;padding-top:12px;text-align:right"><strong>₹${(order.subtotalInPaise / 100).toLocaleString("en-IN")}</strong></td></tr></table><h2 style="font-size:16px;margin-top:24px">Delivery address</h2><p>${escapeHtml(address)}</p><p style="margin-top:24px">Thank you for choosing Bamboo.</p></div>`,
  });
}
