import { config as loadEnv } from "dotenv";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/database.js";
import { CategoryModel } from "../models/category.js";
import { ItemModel } from "../models/item.js";

loadEnv();

interface SanityCategory {
  title?: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
}

interface SanityProduct {
  title?: string;
  slug?: string;
  price?: number;
  shortDescription?: string;
  category?: { title?: string };
  imageUrl?: string;
}

interface SanityCatalog {
  categories?: SanityCategory[];
  products?: SanityProduct[];
}

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function fetchSanityCatalog(): Promise<SanityCatalog> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim();
  if (!projectId || !dataset) {
    throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET in Server/.env.");
  }

  const query = `{
    "categories": *[_type == "productCategory"] | order(title asc) {
      title,
      "slug": slug.current,
      description,
      "imageUrl": image.asset->url
    },
    "products": *[_type == "product"] | order(_createdAt asc) {
      title,
      "slug": slug.current,
      price,
      shortDescription,
      "category": category->{title},
      "imageUrl": coalesce(cloudinaryImages[0].url, image.asset->url)
    }
  }`;
  const endpoint = `https://${projectId}.api.sanity.io/v2021-06-07/data/query/${encodeURIComponent(dataset)}?query=${encodeURIComponent(query)}`;
  const token = process.env.SANITY_API_READ_TOKEN?.trim();
  const response = await fetch(endpoint, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!response.ok) {
    throw new Error(`Sanity catalog request failed (${response.status}). Verify the dataset and read access.`);
  }

  const payload = await response.json() as { result?: SanityCatalog };
  if (!payload.result) {
    throw new Error("Sanity returned an invalid catalog response.");
  }
  return payload.result;
}

async function ensureCategory(source: SanityCategory): Promise<string> {
  const name = source.title?.trim();
  if (!name) throw new Error("A Sanity category is missing its title.");

  const existing = await CategoryModel.findOne({ name }).exec();
  if (existing) return existing.name;

  const slug = slugify(source.slug ?? name);
  if (!slug) throw new Error(`Could not create a URL slug for category "${name}".`);
  if (await CategoryModel.exists({ slug })) {
    throw new Error(`Category slug "${slug}" is already assigned to a different category.`);
  }

  await CategoryModel.create({
    name,
    slug,
    description: source.description ?? "",
    imageUrl: source.imageUrl ?? null,
    imagePublicId: null,
    showOnStorefront: true,
    sortOrder: 0,
  });
  return name;
}

async function migrateCatalog(): Promise<void> {
  const catalog = await fetchSanityCatalog();
  const categories = catalog.categories ?? [];
  const products = catalog.products ?? [];
  let createdCategories = 0;
  let createdProducts = 0;
  let skippedProducts = 0;

  for (const category of categories) {
    const existed = category.title
      ? await CategoryModel.exists({ name: category.title.trim() })
      : false;
    await ensureCategory(category);
    if (!existed) createdCategories += 1;
  }

  for (const product of products) {
    const name = product.title?.trim();
    const slug = slugify(product.slug ?? name ?? "");
    if (!name || !slug) {
      throw new Error("A Sanity product is missing a valid title or slug; no further products were imported.");
    }
    if (await ItemModel.exists({ slug })) {
      skippedProducts += 1;
      continue;
    }

    const sourcePrice = product.price;
    if (typeof sourcePrice !== "number" || !Number.isFinite(sourcePrice) || sourcePrice < 0) {
      throw new Error(`Product "${name}" has no valid price; no further products were imported.`);
    }
    const priceInRupees = sourcePrice < 150 ? Math.round(sourcePrice * 80) : sourcePrice;
    const categoryName = product.category?.title?.trim()
      ? await ensureCategory({ title: product.category.title.trim() })
      : "";

    await ItemModel.create({
      name,
      slug,
      description: product.shortDescription ?? "",
      category: categoryName,
      stockQuantity: null,
      priceInPaise: Math.round(priceInRupees * 100),
      currency: "INR",
      imageUrl: product.imageUrl ?? null,
      imagePublicId: null,
    });
    createdProducts += 1;
  }

  console.log(
    `Catalog import complete: ${createdCategories} categories created, ${createdProducts} products created, ${skippedProducts} products skipped because their slugs already existed.`,
  );
}

async function main(): Promise<void> {
  await connectToDatabase();
  try {
    await migrateCatalog();
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown catalog migration error.";
  console.error(`Catalog migration failed: ${message}`);
  process.exitCode = 1;
});
