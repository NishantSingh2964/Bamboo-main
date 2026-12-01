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

const categoryRefs = {
  "Home Decor": "prod-cat-home-decor",
  "Kitchen": "prod-cat-kitchen",
  "Lifestyle": "prod-cat-lifestyle",
  "Accessories": "prod-cat-accessories",
  "Outdoor": "prod-cat-outdoor",
};

const products = [
  {
    _id: "prod-bamboo-table-lamp",
    _type: "product",
    title: "Bamboo Table Lamp",
    slug: { current: "bamboo-table-lamp" },
    sku: "VANA-HD-001",
    price: 1999,
    compareAtPrice: 2499,
    category: { _type: "reference", _ref: categoryRefs["Home Decor"] },
    shortDescription: "Warm woven bamboo ambient table lamp handcrafted for calm modern bedrooms and living rooms.",
    isBestseller: true,
  },
  {
    _id: "prod-hanging-planter",
    _type: "product",
    title: "Hanging Planter",
    slug: { current: "hanging-planter" },
    sku: "VANA-HD-002",
    price: 799,
    compareAtPrice: 999,
    category: { _type: "reference", _ref: categoryRefs["Home Decor"] },
    shortDescription: "Suspended natural bamboo planter basket with breathable woven pattern for indoor greenery.",
    isBestseller: false,
  },
  {
    _id: "prod-bamboo-water-bottle",
    _type: "product",
    title: "Bamboo Water Bottle",
    slug: { current: "bamboo-water-bottle" },
    sku: "VANA-LS-003",
    price: 999,
    compareAtPrice: 1299,
    category: { _type: "reference", _ref: categoryRefs["Lifestyle"] },
    shortDescription: "Insulated stainless-core hydration flask wrapped in sustainably harvested natural bamboo.",
    isBestseller: false,
  },
  {
    _id: "prod-wooden-bookshelf",
    _type: "product",
    title: "Wooden Bookshelf",
    slug: { current: "wooden-bookshelf" },
    sku: "VANA-HD-004",
    price: 2499,
    compareAtPrice: 3199,
    category: { _type: "reference", _ref: categoryRefs["Home Decor"] },
    shortDescription: "Minimalist tiered bamboo display shelf built for books, plants, and everyday essentials.",
    isBestseller: false,
  },
  {
    _id: "prod-bamboo-cutlery-set",
    _type: "product",
    title: "Bamboo Cutlery Set",
    slug: { current: "bamboo-cutlery-set" },
    sku: "VANA-KT-005",
    price: 599,
    compareAtPrice: 799,
    category: { _type: "reference", _ref: categoryRefs["Kitchen"] },
    shortDescription: "Reusable travel cutlery set crafted from smooth organic bamboo, complete with cotton pouch.",
    isBestseller: true,
  },
  {
    _id: "prod-storage-jar",
    _type: "product",
    title: "Airtight Storage Jar",
    slug: { current: "storage-jar" },
    sku: "VANA-KT-006",
    price: 849,
    compareAtPrice: 1099,
    category: { _type: "reference", _ref: categoryRefs["Kitchen"] },
    shortDescription: "Crystal borosilicate glass canister sealed with an airtight natural bamboo lid for pantry freshness.",
    isBestseller: false,
  },
  {
    _id: "prod-bamboo-desk-organizer",
    _type: "product",
    title: "Bamboo Desk Organizer",
    slug: { current: "bamboo-desk-organizer" },
    sku: "VANA-AC-007",
    price: 1299,
    compareAtPrice: 1699,
    category: { _type: "reference", _ref: categoryRefs["Accessories"] },
    shortDescription: "Modular workspace caddy made from solid pressed bamboo to keep stationery neatly arranged.",
    isBestseller: false,
  },
  {
    _id: "prod-woven-bamboo-basket",
    _type: "product",
    title: "Woven Bamboo Basket",
    slug: { current: "woven-bamboo-basket" },
    sku: "VANA-HD-008",
    price: 1199,
    compareAtPrice: 1499,
    category: { _type: "reference", _ref: categoryRefs["Home Decor"] },
    shortDescription: "Hand-plaited storage and fruit basket crafted by rural artisans using traditional weaving techniques.",
    isBestseller: true,
  },
  {
    _id: "prod-cutting-board",
    _type: "product",
    title: "Bamboo Cutting Board",
    slug: { current: "cutting-board" },
    sku: "VANA-KT-009",
    price: 1499,
    compareAtPrice: 1899,
    category: { _type: "reference", _ref: categoryRefs["Kitchen"] },
    shortDescription: "Heavy-duty, knife-friendly end-grain bamboo chopping board finished with food-grade plant oils.",
    isBestseller: false,
  },
  {
    _id: "prod-bamboo-tea-tumblers",
    _type: "product",
    title: "Bamboo Tea Tumblers (Set of 2)",
    slug: { current: "bamboo-tea-tumblers" },
    sku: "VANA-KT-010",
    price: 899,
    compareAtPrice: 1199,
    category: { _type: "reference", _ref: categoryRefs["Kitchen"] },
    shortDescription: "Naturally insulating double-walled bamboo cups crafted for hot tea, coffee, or chilled beverages.",
    isBestseller: false,
  },
  {
    _id: "prod-outdoor-bamboo-lantern",
    _type: "product",
    title: "Outdoor Bamboo Lantern",
    slug: { current: "outdoor-bamboo-lantern" },
    sku: "VANA-OD-011",
    price: 1799,
    compareAtPrice: 2299,
    category: { _type: "reference", _ref: categoryRefs["Outdoor"] },
    shortDescription: "Weather-treated handwoven bamboo lantern designed to cast warm geometric shadows on patios and balconies.",
    isBestseller: false,
  },
  {
    _id: "prod-bamboo-fiber-bento-box",
    _type: "product",
    title: "Bamboo Fiber Bento Box",
    slug: { current: "bamboo-fiber-bento-box" },
    sku: "VANA-LS-012",
    price: 1099,
    compareAtPrice: 1399,
    category: { _type: "reference", _ref: categoryRefs["Lifestyle"] },
    shortDescription: "Leak-proof, BPA-free lunch box molded from natural bamboo fiber with solid bamboo lid and elastic strap.",
    isBestseller: true,
  },
];

async function seed() {
  console.log("Seeding 12 products into Sanity CMS...");

  for (const prod of products) {
    const existing = await client.getDocument(prod._id);
    if (existing) {
      await client
        .patch(prod._id)
        .set({
          title: prod.title,
          slug: prod.slug,
          sku: prod.sku,
          price: prod.price,
          compareAtPrice: prod.compareAtPrice,
          category: prod.category,
          shortDescription: prod.shortDescription,
          isBestseller: prod.isBestseller,
        })
        .commit();
      console.log(`Updated product: ${prod.title}`);
    } else {
      await client.create(prod);
      console.log(`Created product: ${prod.title}`);
    }
  }

  console.log("All 12 products seeded successfully!");
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
