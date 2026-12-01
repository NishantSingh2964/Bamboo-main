export const requiredProductImageCount = 4;

const maximumImageSize = 5 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateProductImage(file: File): string | null {
  if (!allowedImageTypes.has(file.type)) {
    return "Choose JPEG, PNG, or WebP images.";
  }
  if (file.size > maximumImageSize) {
    return "Each image must be 5 MB or smaller.";
  }
  return null;
}

export function validateProductImages(files: File[], required: boolean): string | null {
  if (files.length === 0 && !required) return null;
  if (files.length !== requiredProductImageCount) {
    return "Select exactly four product images.";
  }
  return files.map(validateProductImage).find((error) => error !== null) ?? null;
}
