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

const categories = [
  { _id: "category-care-guides", _type: "blogCategory", title: "Care Guides", slug: { current: "care-guides" } },
  { _id: "category-sustainability", _type: "blogCategory", title: "Sustainability", slug: { current: "sustainability" } },
  { _id: "category-behind-the-scenes", _type: "blogCategory", title: "Behind the Scenes", slug: { current: "behind-the-scenes" } },
  { _id: "category-home-living", _type: "blogCategory", title: "Home & Living", slug: { current: "home-living" } },
];

const posts = [
  {
    _id: "post-care-for-bamboo-homeware",
    _type: "blogPost",
    title: "The Ultimate Guide to Caring for Your Bamboo Homeware",
    slug: { current: "care-for-bamboo-homeware" },
    excerpt:
      "Learn the essential care rituals to protect, clean, and nourish your bamboo homeware for years of natural warmth and durability.",
    category: { _type: "reference", _ref: "category-care-guides" },
    publishedAt: "2026-04-12T10:00:00.000Z",
  },
  {
    _id: "post-how-to-clean-bamboo-products",
    _type: "blogPost",
    title: "How to Clean Bamboo Products Naturally",
    slug: { current: "how-to-clean-bamboo-products" },
    excerpt:
      "Quick and effective natural cleaning methods to remove stubborn food stains without damaging delicate bamboo fibers or organic plant oils.",
    category: { _type: "reference", _ref: "category-care-guides" },
    publishedAt: "2026-04-18T10:00:00.000Z",
  },
  {
    _id: "post-behind-the-scenes-finish",
    _type: "blogPost",
    title: "Behind the Scenes of Our Artisanal Finish",
    slug: { current: "behind-the-scenes-finish" },
    excerpt:
      "A rare behind-the-scenes look into our non-toxic food-safe finishing process using certified organic plant-based oils and natural tree resins.",
    category: { _type: "reference", _ref: "category-behind-the-scenes" },
    publishedAt: "2026-05-02T10:00:00.000Z",
  },
  {
    _id: "post-our-sourcing-journey",
    _type: "blogPost",
    title: "Our Sustainable Sourcing Journey",
    slug: { current: "our-sourcing-journey" },
    excerpt:
      "Follow our team through rural bamboo groves in Assam and Tripura, meeting the generational artisans who shape every single stem.",
    category: { _type: "reference", _ref: "category-sustainability" },
    publishedAt: "2026-05-11T10:00:00.000Z",
  },
  {
    _id: "post-style-bamboo-home",
    _type: "blogPost",
    title: "5 Ways to Style Bamboo in Your Modern Home",
    slug: { current: "style-bamboo-home" },
    excerpt:
      "Inspirational, minimalist interior design ideas to seamlessly incorporate warm, organic bamboo homeware into contemporary living spaces.",
    category: { _type: "reference", _ref: "category-home-living" },
    publishedAt: "2026-05-26T10:00:00.000Z",
  },
  {
    _id: "post-small-changes-big-impact",
    _type: "blogPost",
    title: "Small Changes, Big Impact: Choosing Plastic-Free",
    slug: { current: "small-changes-big-impact" },
    excerpt:
      "How choosing sustainable, rapidly renewable bamboo over disposable plastic fosters a cleaner, healthier, and calmer everyday home.",
    category: { _type: "reference", _ref: "category-sustainability" },
    publishedAt: "2026-06-04T10:00:00.000Z",
  },
];

async function seed() {
  console.log("Seeding blog categories...");
  for (const cat of categories) {
    await client.createOrReplace(cat);
    console.log(`Created/updated category: ${cat.title}`);
  }

  console.log("Seeding blog posts...");
  for (const post of posts) {
    // Only update fields without overwriting images if the user already uploaded an image
    const existing = await client.getDocument(post._id);
    if (existing) {
      await client
        .patch(post._id)
        .set({
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          category: post.category,
          publishedAt: post.publishedAt,
        })
        .commit();
      console.log(`Updated post: ${post.title}`);
    } else {
      await client.create(post);
      console.log(`Created post: ${post.title}`);
    }
  }

  console.log("Blog posts seeding complete!");
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
