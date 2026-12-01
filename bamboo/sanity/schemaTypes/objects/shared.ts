import { defineField, defineType } from "sanity";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string" }),
    defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
    defineField({ name: "image", title: "Open Graph Image", type: "image" }),
  ],
});

export const buttonLink = defineType({
  name: "buttonLink",
  title: "Button Link",
  type: "object",
  fields: [
    defineField({ name: "label", title: "Label", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "href", title: "URL", type: "string", validation: (Rule) => Rule.required() }),
    defineField({
      name: "variant",
      title: "Variant",
      type: "string",
      options: { list: ["primary", "secondary", "ghost"] },
      initialValue: "primary",
    }),
  ],
});

export const heroSection = defineType({
  name: "heroSection",
  title: "Hero Section",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", title: "Eyebrow", type: "string" }),
    defineField({ name: "heading", title: "Heading", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
    defineField({ name: "image", title: "Section Image", type: "image", options: { hotspot: true } }),
    defineField({ name: "primaryCta", title: "Primary CTA", type: "buttonLink" }),
  ],
});

export const featureItem = defineType({
  name: "featureItem",
  title: "Feature Item",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
    defineField({ name: "iconName", title: "Icon Name", type: "string" }),
  ],
});

export const valueItem = defineType({
  name: "valueItem",
  title: "Value Item",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
    defineField({ name: "iconName", title: "Icon Name", type: "string" }),
    defineField({
      name: "image",
      title: "Value Image",
      type: "image",
      options: { hotspot: true },
    }),
  ],
});

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "object",
  fields: [
    defineField({ name: "quote", title: "Quote", type: "text", rows: 3, validation: (Rule) => Rule.required() }),
    defineField({ name: "name", title: "Customer Name", type: "string" }),
    defineField({ name: "rating", title: "Rating", type: "number", initialValue: 5 }),
  ],
});

export const faqItem = defineType({
  name: "faqItem",
  title: "FAQ Item",
  type: "object",
  fields: [
    defineField({ name: "question", title: "Question", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "answer", title: "Answer", type: "text", rows: 4, validation: (Rule) => Rule.required() }),
    defineField({ name: "category", title: "Category", type: "reference", to: [{ type: "faqCategory" }] }),
  ],
});

export const policySection = defineType({
  name: "policySection",
  title: "Policy Section",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (Rule) => Rule.required() }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [{ type: "block" }],
      validation: (Rule) => Rule.required(),
    }),
  ],
});

export const reelItem = defineType({
  name: "reelItem",
  title: "Reel Item",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "handle", title: "Creator Handle", type: "string", initialValue: "@vanabamboo" }),
    defineField({ name: "thumbnail", title: "Thumbnail / Cover Image", type: "image", options: { hotspot: true } }),
    defineField({ name: "videoUrl", title: "Video URL", type: "url" }),
    defineField({ name: "duration", title: "Duration", type: "string", initialValue: "0:30" }),
    defineField({ name: "views", title: "Views / Likes Count", type: "string", initialValue: "14.2k" }),
    defineField({ name: "product", title: "Tagged Product", type: "reference", to: [{ type: "product" }] }),
  ],
});

export const categoryCard = defineType({
  name: "categoryCard",
  title: "Category Card",
  type: "object",
  fields: [
    defineField({ name: "name", title: "Category Name", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "description", title: "Description / Tagline", type: "string" }),
    defineField({ name: "image", title: "Category Image", type: "image", options: { hotspot: true } }),
    defineField({ name: "productCount", title: "Product Count Text", type: "string" }),
  ],
});

export const newsletterCta = defineType({
  name: "newsletterCta",
  title: "Newsletter CTA",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", title: "Eyebrow", type: "string", initialValue: "Join The Movement" }),
    defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Simple living, delivered to your inbox." }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 2,
      initialValue: "Subscribe for seasonal bamboo collections, mindful living stories, and 10% off your first order.",
    }),
    defineField({ name: "image", title: "Background Image", type: "image", options: { hotspot: true } }),
    defineField({ name: "buttonText", title: "Subscribe Button Text", type: "string", initialValue: "Subscribe" }),
    defineField({ name: "placeholder", title: "Input Placeholder", type: "string", initialValue: "Enter your email address..." }),
    defineField({ name: "disclaimer", title: "Disclaimer Note", type: "string", initialValue: "No spam, ever. Unsubscribe anytime with a single click." }),
    defineField({ name: "primaryCta", title: "Optional Secondary Link", type: "buttonLink" }),
  ],
});
