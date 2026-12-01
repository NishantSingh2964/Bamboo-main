import cors from "cors";
import { clerkMiddleware, getAuth } from "@clerk/express";
import dotenv from "dotenv";
import express from "express";
import { connectToDatabase } from "./config/database.js";
import { errorHandler } from "./middleware/error-handler.js";
import itemsRouter from "./routes/items.js";
import ordersRouter from "./routes/orders.js";
import uploadsRouter from "./routes/uploads.js";
import usersRouter from "./routes/users.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT ?? 4000);
const parseOrigins = (value: string): string[] =>
  value.split(",").map((origin) => origin.trim()).filter(Boolean);
const allowedOrigins = new Set([
  ...parseOrigins(process.env.CLIENT_ORIGIN ?? "http://localhost:3000"),
  ...parseOrigins(process.env.ADMIN_ORIGIN ?? "http://localhost:3001"),
]);

app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
  credentials: true,
}));
app.use(clerkMiddleware());
app.use(express.json({ limit: "1mb" }));

app.use("/api/items", itemsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/uploads", uploadsRouter);
app.use("/api/users", usersRouter);

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/auth/me", (request, response) => {
  const { isAuthenticated, userId, sessionId } = getAuth(request);

  if (!isAuthenticated || !userId) {
    response.status(401).json({ error: "Unauthorized" });
    return;
  }

  response.json({ userId, sessionId });
});

app.use((_request, response) => {
  response.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

async function startServer(): Promise<void> {
  await connectToDatabase();

  app.listen(port, () => {
    console.log(`Bamboo API listening on http://localhost:${port}`);
  });
}

startServer().catch((error: unknown) => {
  const message =
    error instanceof Error && error.message === "MONGODB_URI is not set"
      ? error.message
      : "MongoDB connection failed. Check the Atlas URI, network access list, and database user.";

  console.error(`API startup failed: ${message}`);
  process.exitCode = 1;
});
