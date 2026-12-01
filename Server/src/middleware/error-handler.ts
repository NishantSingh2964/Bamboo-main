import mongoose from "mongoose";
import { MulterError } from "multer";
import { ZodError } from "zod";
import type { ErrorRequestHandler } from "express";
import { ApiError } from "../lib/api-error.js";

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function getBodyParserError(error: unknown): { status: number; message: string } | null {
  if (typeof error !== "object" || error === null || !("type" in error)) {
    return null;
  }

  if (error.type === "entity.parse.failed") {
    return { status: 400, message: "Request body contains invalid JSON." };
  }
  if (error.type === "entity.too.large") {
    return { status: 413, message: "Request body is too large." };
  }

  return null;
}

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ApiError) {
    response.status(error.statusCode).json({ error: error.message });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      error: "Validation failed",
      issues: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof MulterError) {
    const isTooLarge = error.code === "LIMIT_FILE_SIZE";
    response.status(isTooLarge ? 413 : 400).json({
      error: isTooLarge ? "Image must be 5 MB or smaller." : "Invalid multipart upload.",
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    response.status(400).json({ error: "Invalid request data" });
    return;
  }

  if (isDuplicateKeyError(error)) {
    response.status(409).json({ error: "A record with that unique value already exists." });
    return;
  }

  const bodyParserError = getBodyParserError(error);
  if (bodyParserError) {
    response.status(bodyParserError.status).json({ error: bodyParserError.message });
    return;
  }

  console.error("API request failed", {
    method: request.method,
    path: request.path,
    errorName: error instanceof Error ? error.name : "UnknownError",
  });
  response.status(500).json({ error: "Internal server error" });
};
