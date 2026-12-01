import { v2 as cloudinary } from "cloudinary";
import { Readable } from "node:stream";
import { ApiError } from "../lib/api-error.js";

export interface UploadedProductImage {
  imageUrl: string;
  imagePublicId: string;
}

export interface UploadedProductGallery {
  imageUrls: string[];
  imagePublicIds: string[];
}

async function uploadImage(buffer: Buffer, folder: string, label: string): Promise<UploadedProductImage> {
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
        folder,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        overwrite: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          console.error(`Cloudinary ${label.toLowerCase()} image upload failed`, {
            errorName: error.name,
          });
          reject(new ApiError(502, `Cloudinary could not store the ${label.toLowerCase()} image.`));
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

export function uploadProductImage(buffer: Buffer): Promise<UploadedProductImage> {
  return uploadImage(buffer, "bamboo/products", "Product");
}

export async function uploadProductImages(buffers: Buffer[]): Promise<UploadedProductGallery> {
  const uploaded: UploadedProductImage[] = [];
  try {
    for (const buffer of buffers) {
      uploaded.push(await uploadProductImage(buffer));
    }
  } catch (error: unknown) {
    await cleanupUploadedProductImages(uploaded.map((image) => image.imagePublicId));
    throw error;
  }

  return {
    imageUrls: uploaded.map((image) => image.imageUrl),
    imagePublicIds: uploaded.map((image) => image.imagePublicId),
  };
}

export async function cleanupUploadedProductImages(publicIds: string[]): Promise<void> {
  await Promise.all(publicIds.map(async (publicId) => {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (error: unknown) {
      console.error("Could not clean up an incomplete product image upload", {
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
    }
  }));
}

export function uploadCategoryImage(buffer: Buffer): Promise<UploadedProductImage> {
  return uploadImage(buffer, "bamboo/categories", "Category");
}

export function uploadOccasionImage(buffer: Buffer): Promise<UploadedProductImage> {
  return uploadImage(buffer, "bamboo/occasions", "Occasion");
}
