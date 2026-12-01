import multer from "multer";
import { ApiError } from "../lib/api-error.js";

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export const receiveProductImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new ApiError(415, "Upload a JPEG, PNG, or WebP image."));
      return;
    }

    callback(null, true);
  },
}).single("image");

export const receiveProductImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
  fileFilter: (_request, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new ApiError(415, "Upload JPEG, PNG, or WebP product images."));
      return;
    }

    callback(null, true);
  },
}).array("images", 4);
