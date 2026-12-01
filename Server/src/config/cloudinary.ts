import { v2 as cloudinary } from "cloudinary";
import { Readable } from "node:stream";
import { ApiError } from "../lib/api-error.js";

export interface UploadedProductImage {
  imageUrl: string;
  imagePublicId: string;
}

export async function uploadProductImage(buffer: Buffer): Promise<UploadedProductImage> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new ApiError(
      503,
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "bamboo/products",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        overwrite: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary product image upload failed", {
            errorName: error.name,
          });
          reject(new ApiError(502, "Cloudinary could not store the product image."));
          return;
        }

        if (!result?.secure_url || !result.public_id) {
          reject(new ApiError(502, "Cloudinary returned an incomplete upload result."));
          return;
        }

        resolve({
          imageUrl: result.secure_url,
          imagePublicId: result.public_id,
        });
      },
    );

    Readable.from([buffer]).pipe(uploadStream);
  });
}
