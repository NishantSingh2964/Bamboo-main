import { Router } from "express";
import { uploadProductImage } from "../config/cloudinary.js";
import { ApiError } from "../lib/api-error.js";
import { requireAdmin, requireAuthentication } from "../middleware/auth.js";
import { receiveProductImage } from "../middleware/product-image-upload.js";

const router = Router();

router.post(
  "/products",
  requireAuthentication,
  requireAdmin,
  receiveProductImage,
  async (request, response) => {
    if (!request.file) {
      throw new ApiError(400, "Attach an image file using the 'image' field.");
    }

    const uploadedImage = await uploadProductImage(request.file.buffer);
    response.status(201).json({ data: uploadedImage });
  },
);

export default router;
