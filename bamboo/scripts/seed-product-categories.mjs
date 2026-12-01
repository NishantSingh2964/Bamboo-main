import { readFileSync } from "node:fs";
import { createClient } from "next-sanity";

function loadEnv() {
  const env = readFileSync(".env", "utf8");
  for (const line of env.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    process.env[key] = process.env[key] ?? value;
  }
}

loadEnv();

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

const productCategories = [
  {
    _id: "prod-cat-home-decor",
    _type: "productCategory",
    title: "Home Decor",
    slug: { current: "home-decor" },
    description: "Lamps, planters & vases",
    productCount: "24 Products",
  },
  {
    _id: "prod-cat-kitchen",
    _type: "productCategory",
    title: "Kitchen",
    slug: { current: "kitchen" },
    description: "Bowls, boards & utensils",
    productCount: "18 Products",
  },
  {
    _id: "prod-cat-lifestyle",
    _type: "productCategory",
    title: "Lifestyle",
    slug: { current: "lifestyle" },
    description: "Bento boxes & organizers",
    productCount: "12 Products",
  },
  {
    _id: "prod-cat-accessories",
    _type: "productCategory",
    title: "Accessories",
    slug: { current: "accessories" },
    description: "Bottles, cutlery & straws",
    productCount: "10 Products",
  },
  {
    _id: "prod-cat-outdoor",
    _type: "productCategory",
    title: "Outdoor",
    slug: { current: "outdoor" },
    description: "Lanterns & patio decor",
    productCount: "8 Products",
  },
];

async function seed() {
  console.log("Seeding product categories...");
  for (const cat of productCategories) {
    const existing = await client.getDocument(cat._id);
    if (existing) {
      await client
        .patch(cat._id)
        .set({
          title: cat.title,
          slug: cat.slug,
          description: cat.description,
          productCount: cat.productCount,
        })
        .commit();
      console.log(`Updated category: ${cat.title}`);
    } else {
      await client.create(cat);
      console.log(`Created category: ${cat.title}`);
    }
  }

  // Also link them to homePage featuredCategories if not already set
  const homePage = await client.getDocument("homePage");
  if (homePage && (!homePage.categoriesSection?.featuredCategories || homePage.categoriesSection.featuredCategories.length === 0)) {
    await client
      .patch("homePage")
      .setIfMissing({ categoriesSection: {} })
      .set({
        "categoriesSection.featuredCategories": productCategories.map((c, idx) => ({
          _type: "reference",
          _ref: c._id,
          _key: `feat-cat-${idx}`,
        })),
      })
      .commit();
    console.log("Linked featuredCategories to homePage!");
  }

  console.log("Product categories seeding complete!");
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
