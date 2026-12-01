import { defineField, defineType } from "sanity";

export const favoritesPageSettings = defineType({
  name: "favoritesPageSettings",
  title: "Favorites Page Settings",
  type: "document",
  preview: { prepare: () => ({ title: "Favorites Page Settings" }) },
  fields: [
    defineField({ name: "heroImage", title: "Favorites Hero Background Image", type: "image", options: { hotspot: true } }),
    defineField({ name: "heroImageAlt", title: "Hero Image Alt Text", type: "string" }),
  ],
});
