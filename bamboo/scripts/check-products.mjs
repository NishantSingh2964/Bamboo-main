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
  apiVersion: "2024-01-01",
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

async function main() {
  const res = await client.fetch(`*[_type == "product"] | order(_createdAt desc){
    _id,
    title,
    slug,
    price,
    isBestseller,
    "hasImage": defined(image),
    "hasImages": count(images),
    "hasCloudinary": count(cloudinaryImages)
  }`);
  console.log("Count:", res.length);
  console.log("Products:", JSON.stringify(res, null, 2));
}

main().catch(console.error);
