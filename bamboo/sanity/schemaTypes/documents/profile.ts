import { defineField, defineType } from "sanity";

export const profilePageSettings = defineType({
  name: "profilePageSettings",
  title: "Profile Page Settings",
  type: "document",
  preview: {
    prepare: () => ({ title: "Profile Page Settings" }),
  },
  fields: [
    defineField({ name: "heroImage", title: "Profile Hero Background Image", type: "image", options: { hotspot: true } }),
    defineField({ name: "heroImageAlt", title: "Hero Image Alt Text", type: "string" }),
  ],
});
