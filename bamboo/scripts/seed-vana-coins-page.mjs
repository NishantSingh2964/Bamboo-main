import { readFileSync } from "node:fs";
import { createClient } from "next-sanity";

function loadEnv() {
  try {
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
  } catch {
    // Environment variables may be provided by the invoking shell instead.
  }
}

loadEnv();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_TOKEN;

if (!projectId || !dataset || !token) {
  throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, and SANITY_API_TOKEN before seeding.");
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
  token,
  useCdn: false,
});

const content = {
  eyebrow: "VANA rewards",
  heading: "Your VANA coins.",
  description: "Earn coins with every order and use them toward your next thoughtful purchase.",
  coinBalanceTitle: "Available coin balance",
  earningRateCoins: 100,
  earningSpendAmount: 100,
  expiryMonths: 1,
  earnTitle: "How to earn coins",
  earnDescription: "Coins are added to your VANA balance when your order is complete.",
  useTitle: "How to use coins",
  useDescription: "Apply eligible coins at checkout. The discount amount is shown before you confirm.",
  coinsPerRupee: 1,
  maxOrderDiscountPercent: 50,
  expiryNote: "Any coins left unused after their validity period expire automatically.",
  redemptionNote: "Unused eligible coins remain in your balance after a purchase.",
  activityTitle: "Coin history",
};

const documentId = "vanaCoinsPageSettings";
const existing = await client.getDocument(documentId);

if (existing) {
  const seededCopyMigration = {};
  if (existing.earnDescription === "Earn 100 VANA coins for every ₹100 spent. Coins are credited after your order is complete.") {
    seededCopyMigration.earnDescription = content.earnDescription;
  }
  if (existing.useDescription === "1 VANA coin = ₹1. Apply coins at checkout to cover up to 50% of your order total.") {
    seededCopyMigration.useDescription = content.useDescription;
  }
  if (existing.expiryNote === "Each coin batch remains available for one month from the date it is earned. Unused coins expire after one month.") {
    seededCopyMigration.expiryNote = content.expiryNote;
  }
  if (existing.redemptionNote === "Your available balance and eligible discount will be shown at checkout before you apply coins.") {
    seededCopyMigration.redemptionNote = content.redemptionNote;
  }
  const patch = client.patch(documentId).setIfMissing(content);
  if (Object.keys(seededCopyMigration).length) patch.set(seededCopyMigration);
  await patch.commit();
  console.log("VANA Coins settings already existed; default content was added only to empty fields.");
} else {
  await client.create({ _id: documentId, _type: "vanaCoinsPageSettings", ...content });
  console.log("Seeded VANA Coins page settings. Add the coin image in Sanity Studio when ready.");
}
