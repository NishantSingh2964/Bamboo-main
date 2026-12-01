import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
  fields: [
    defineField({ name: "siteName", title: "Site Name", type: "string", initialValue: "VANA" }),
    defineField({ name: "tagline", title: "Tagline", type: "string" }),
    defineField({ name: "logoImage", title: "Brand Logo Image", type: "image", options: { hotspot: true }, description: "Logo image displayed in the site navigation and footer." }),
    defineField({ name: "logoImageAlt", title: "Brand Logo Alt Text", type: "string", initialValue: "VANA" }),
    defineField({
      name: "navigation",
      title: "Navigation",
      type: "array",
      of: [{ type: "buttonLink" }],
    }),
    defineField({
      name: "footerColumns",
      title: "Footer Columns",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string" }),
            defineField({ name: "links", title: "Links", type: "array", of: [{ type: "buttonLink" }] }),
          ],
        },
      ],
    }),
    defineField({ name: "contactEmail", title: "Contact Email", type: "string" }),
    defineField({ name: "contactPhone", title: "Contact Phone", type: "string" }),
    defineField({ name: "address", title: "Address", type: "text", rows: 3 }),
    defineField({
      name: "globalNewsletterCta",
      title: "Global Newsletter CTA",
      type: "newsletterCta",
      description: "Default newsletter CTA component used across the website.",
    }),
    defineField({ name: "seo", title: "Default SEO", type: "seo" }),
  ],
});

