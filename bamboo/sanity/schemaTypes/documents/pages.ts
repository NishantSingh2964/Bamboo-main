import { defineField, defineType } from "sanity";

const productGridField = defineField({
  name: "productSelection",
  title: "Product Selection",
  type: "array",
  of: [{ type: "reference", to: [{ type: "product" }] }],
});

export const homePage = defineType({
  name: "homePage",
  title: "Home Page",
  type: "document",
  preview: {
    prepare: () => ({ title: "Home Page" }),
  },
  initialValue: {
    hero: {
      heading: "Bamboo, shaped for everyday life",
      description:
        "Thoughtfully designed bamboo home essentials that bring natural beauty, durability and calm to your everyday spaces.",
      primaryCta: { label: "Shop Home Essentials", href: "/shop", variant: "primary" },
    },
  },
  fields: [
    defineField({ name: "hero", title: "Hero", type: "heroSection" }),
    defineField({ name: "featureStrip", title: "Feature Strip", type: "array", of: [{ type: "featureItem" }] }),
    defineField({ ...productGridField, name: "bestsellers", title: "Bestsellers" }),
    defineField({ name: "storyTeaser", title: "Story Teaser", type: "heroSection" }),
    defineField({ name: "testimonials", title: "Testimonials", type: "array", of: [{ type: "testimonial" }] }),
    defineField({ name: "newsletterCta", title: "Newsletter CTA", type: "heroSection" }),
    defineField({
      name: "reelsSection",
      title: "Reels Section",
      type: "object",
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string", initialValue: "Watch & Shop" }),
        defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Moments in Motion" }),
        defineField({
          name: "description",
          title: "Description",
          type: "text",
          rows: 2,
          initialValue: "Explore how our handcrafted bamboo homeware brings calm, sustainable warmth to real spaces.",
        }),
        defineField({ name: "instagramHandle", title: "Instagram Handle", type: "string", initialValue: "@vanabamboo" }),
        defineField({ name: "instagramUrl", title: "Instagram Profile URL", type: "url", initialValue: "https://instagram.com" }),
        defineField({ name: "reels", title: "Reels List", type: "array", of: [{ type: "reelItem" }] }),
      ],
    }),
    defineField({
      name: "categoriesSection",
      title: "Shop By Category Section",
      type: "object",
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string", initialValue: "Curated Collections" }),
        defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Shop by Category" }),
        defineField({
          name: "description",
          title: "Description",
          type: "text",
          rows: 2,
          initialValue: "Explore our consciously crafted bamboo collections designed for every corner of your home.",
        }),
        defineField({
          name: "featuredCategories",
          title: "Featured Categories (Choose from Product Categories)",
          description: "Select which categories to feature in the Shop by Category section on the homepage.",
          type: "array",
          of: [{ type: "reference", to: [{ type: "productCategory" }] }],
        }),
        defineField({
          name: "categories",
          title: "Custom Category Cards (Fallback)",
          type: "array",
          of: [{ type: "categoryCard" }],
        }),
      ],
    }),
    defineField({
      name: "faqSection",
      title: "FAQ Section",
      type: "object",
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string", initialValue: "Common Questions" }),
        defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Frequently Asked Questions" }),
        defineField({
          name: "description",
          title: "Description",
          type: "text",
          rows: 2,
          initialValue: "Everything you need to know about our handcrafted bamboo homeware, conscious materials, orders and care.",
        }),
        defineField({
          name: "items",
          title: "FAQ Items",
          type: "array",
          of: [{ type: "faqItem" }],
        }),
        defineField({
          name: "supportBox",
          title: "Support Card (Left)",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", initialValue: "Have more questions?" }),
            defineField({ name: "subtitle", title: "Subtitle", type: "string", initialValue: "We typically respond within a few hours" }),
            defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
            defineField({ name: "buttonLabel", title: "Button Label", type: "string", initialValue: "Get in Touch" }),
            defineField({ name: "buttonHref", title: "Button Link", type: "string", initialValue: "/contact" }),
          ],
        }),
        defineField({
          name: "secondaryBox",
          title: "Care & Orders Card (Right)",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", initialValue: "Need help with care or orders?" }),
            defineField({ name: "subtitle", title: "Subtitle", type: "string", initialValue: "14-day returns & bamboo care guides" }),
            defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
            defineField({ name: "buttonLabel", title: "Button Label", type: "string", initialValue: "Read Care Guide" }),
            defineField({ name: "buttonHref", title: "Button Link", type: "string", initialValue: "/journal" }),
          ],
        }),
      ],
    }),
    defineField({
      name: "newsletterSection",
      title: "Global Newsletter Section",
      type: "newsletterCta",
    }),
    defineField({ name: "seo", title: "SEO", type: "seo" }),
  ],
});

export const shopPage = defineType({
  name: "shopPage",
  title: "Shop Page",
  type: "document",
  preview: {
    prepare: () => ({ title: "Shop Page" }),
  },
  initialValue: {
    hero: {
      eyebrow: "Shop",
      heading: "Thoughtful bamboo for a simpler life",
      description: "Discover sustainable, handcrafted bamboo essentials for your home, kitchen and everyday moments.",
    },
  },
  fields: [
    defineField({ name: "hero", title: "Hero", type: "heroSection" }),
    defineField({ name: "featureStrip", title: "Feature Strip", type: "array", of: [{ type: "featureItem" }] }),
    defineField({ name: "resultsLabel", title: "Results Label", type: "string" }),
    defineField({ name: "emptyStateTitle", title: "Empty State Title", type: "string" }),
    defineField({ name: "emptyStateDescription", title: "Empty State Description", type: "text", rows: 2 }),
    defineField({ name: "seo", title: "SEO", type: "seo" }),
  ],
});

export const productDetailPageSettings = defineType({
  name: "productDetailPageSettings",
  title: "Product Detail Page Settings",
  type: "document",
  preview: {
    prepare: () => ({ title: "Product Detail Page Settings" }),
  },
  initialValue: {
    relatedProductsTitle: "You may also like",
  },
  fields: [
    defineField({ name: "relatedProductsTitle", title: "Related Products Title", type: "string" }),
    defineField({ name: "reviewsTitle", title: "Reviews Title", type: "string" }),
    defineField({ name: "featureStrip", title: "Feature Strip", type: "array", of: [{ type: "featureItem" }] }),
    defineField({ name: "promiseTitle", title: "Promise Title", type: "string" }),
    defineField({ name: "promiseText", title: "Promise Text", type: "text", rows: 3 }),
  ],
});

export const cartPageSettings = defineType({
  name: "cartPageSettings",
  title: "Cart Page Settings",
  type: "document",
  preview: {
    prepare: () => ({ title: "Cart Page Settings" }),
  },
  fields: [
    defineField({ name: "hero", title: "Cart Hero", type: "heroSection" }),
    defineField({ name: "title", title: "Title", type: "string" }),
    defineField({ name: "promoLabel", title: "Promo Label", type: "string" }),
    defineField({ name: "summaryTitle", title: "Summary Title", type: "string" }),
  ],
});

export const checkoutPageSettings = defineType({
  name: "checkoutPageSettings",
  title: "Checkout Page Settings",
  type: "document",
  preview: {
    prepare: () => ({ title: "Checkout Page Settings" }),
  },
  fields: [
    defineField({ name: "hero", title: "Checkout Hero", type: "heroSection" }),
    defineField({ name: "steps", title: "Steps", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "confirmation", title: "Confirmation State", type: "heroSection" }),
  ],
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About Page",
  type: "document",
  preview: {
    prepare: () => ({ title: "About Page" }),
  },
  initialValue: {
    hero: {
      eyebrow: "About VANA",
      heading: "Thoughtful home essentials for a better tomorrow.",
    },
  },
  fields: [
    defineField({ name: "hero", title: "Hero", type: "heroSection" }),
    defineField({ name: "featureStrip", title: "Feature Strip", type: "array", of: [{ type: "featureItem" }] }),
    defineField({ name: "storySection", title: "Our Story Section", type: "heroSection" }),
    defineField({
      name: "timelineSection",
      title: "Timeline / Brand Journey (Bamboo Stalk & Leaf)",
      type: "object",
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string", initialValue: "Our Journey" }),
        defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Growing Like Bamboo: Our Story in Motion" }),
        defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
        defineField({
          name: "milestones",
          title: "Milestone Story Cards",
          type: "array",
          of: [
            {
              type: "object",
              fields: [
                defineField({ name: "year", title: "Year (e.g. 2021, 2022)", type: "string" }),
                defineField({ name: "title", title: "Milestone Title", type: "string" }),
                defineField({ name: "description", title: "Story / Description", type: "text", rows: 3 }),
                defineField({ name: "tag", title: "Achievement Tag (e.g. 100% Plastic-Free)", type: "string" }),
              ],
            },
          ],
        }),
      ],
    }),
    defineField({
      name: "creatorsSection",
      title: "Helping Creators Directly Section",
      type: "object",
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string", initialValue: "Empowering Creators Directly" }),
        defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Crafted by Hands. Empowering Our Creators." }),
        defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
        defineField({
          name: "mainImage",
          title: "Main Featured Image (Large Left)",
          type: "object",
          fields: [
            defineField({ name: "image", title: "Image", type: "image", options: { hotspot: true } }),
            defineField({ name: "tag", title: "Tag / Badge", type: "string", initialValue: "Master Weavers" }),
            defineField({ name: "title", title: "Title", type: "string", initialValue: "Centuries of Heritage, Reimagined for Today" }),
            defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
          ],
        }),
        defineField({
          name: "secondaryImageTop",
          title: "Secondary Image Top (Right)",
          type: "object",
          fields: [
            defineField({ name: "image", title: "Image", type: "image", options: { hotspot: true } }),
            defineField({ name: "tag", title: "Tag / Badge", type: "string", initialValue: "100% Direct Trade" }),
            defineField({ name: "title", title: "Title", type: "string", initialValue: "Ethical Compensation, Zero Intermediaries" }),
            defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
          ],
        }),
        defineField({
          name: "secondaryImageBottom",
          title: "Secondary Image Bottom (Right)",
          type: "object",
          fields: [
            defineField({ name: "image", title: "Image", type: "image", options: { hotspot: true } }),
            defineField({ name: "tag", title: "Tag / Badge", type: "string", initialValue: "Community Growth" }),
            defineField({ name: "title", title: "Title", type: "string", initialValue: "Investing in Craft Village Ecosystems" }),
            defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
          ],
        }),
        defineField({
          name: "stats",
          title: "Impact Metric Pills",
          type: "array",
          of: [
            {
              type: "object",
              fields: [
                defineField({ name: "value", title: "Stat Value (e.g. 100%, 70+)", type: "string" }),
                defineField({ name: "label", title: "Stat Label", type: "string" }),
              ],
            },
          ],
        }),
        defineField({
          name: "bottomBanner",
          title: "Bottom Call-To-Action Card",
          type: "object",
          fields: [
            defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Every piece you bring home supports a family of makers." }),
            defineField({ name: "description", title: "Description", type: "text", rows: 2, initialValue: "Choose conscious homeware that brings lasting natural calm while honoring ethical craftsmanship." }),
            defineField({ name: "buttonLabel", title: "Button Label", type: "string", initialValue: "Explore Artisan Creations" }),
            defineField({ name: "buttonHref", title: "Button Link", type: "string", initialValue: "/shop" }),
          ],
        }),
      ],
    }),
    defineField({ name: "valuesIntro", title: "Values Intro Copy", type: "text", rows: 3 }),
    defineField({ name: "values", title: "Values", type: "array", of: [{ type: "valueItem" }] }),
    defineField({
      name: "teamSection",
      title: "Know Our Team Section",
      type: "object",
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string", initialValue: "Know Our Team" }),
        defineField({ name: "heading", title: "Heading", type: "string", initialValue: "The people behind every piece." }),
        defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
        defineField({ name: "videoUrl", title: "YouTube Video URL", type: "string", initialValue: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }),
        defineField({ name: "founderName", title: "Founder Name", type: "string", initialValue: "Nishant Singh" }),
        defineField({ name: "founderTitle", title: "Founder Title / Role", type: "string", initialValue: "Founder & Creative Director" }),
        defineField({ name: "founderBio", title: "Founder Bio / Quote", type: "text", rows: 4 }),
        defineField({ name: "founderImage", title: "Founder Image", type: "image", options: { hotspot: true } }),
      ],
    }),
    defineField({ name: "journeyCta", title: "Join Our Journey CTA", type: "heroSection" }),
    defineField({ name: "seo", title: "SEO", type: "seo" }),
  ],
});

export const faqPage = defineType({
  name: "faqPage",
  title: "FAQ Page",
  type: "document",
  preview: {
    prepare: () => ({ title: "FAQ Page" }),
  },
  fields: [
    defineField({ name: "hero", title: "Page Header", type: "heroSection" }),
    defineField({ name: "items", title: "FAQ Items", type: "array", of: [{ type: "faqItem" }] }),
    defineField({ name: "contactCta", title: "Contact CTA", type: "heroSection" }),
    defineField({ name: "seo", title: "SEO", type: "seo" }),
  ],
});

export const contactPage = defineType({
  name: "contactPage",
  title: "Contact Page",
  type: "document",
  preview: {
    prepare: () => ({ title: "Contact Page" }),
  },
  initialValue: {
    hero: {
      eyebrow: "Get in touch",
      heading: "We'd love to hear from you",
      description:
        "Have a question, feedback, or just want to say hello? Our team is here to help. Fill out the form or reach us through the details below.",
    },
  },
  fields: [
    defineField({ name: "hero", title: "Page Header", type: "heroSection" }),
    defineField({ name: "featureStrip", title: "Feature Strip", type: "array", of: [{ type: "featureItem" }] }),
    defineField({ name: "formEyebrow", title: "Form Eyebrow", type: "string" }),
    defineField({ name: "formTitle", title: "Form Title", type: "string" }),
    defineField({ name: "formIntro", title: "Form Intro", type: "text", rows: 3 }),
    defineField({ name: "detailsEyebrow", title: "Details Eyebrow", type: "string" }),
    defineField({ name: "detailsTitle", title: "Details Title", type: "string" }),
    defineField({ name: "email", title: "Email Address", type: "string", initialValue: "hello@vanahomeware.com" }),
    defineField({ name: "emailNote", title: "Email Note / Response Time", type: "string", initialValue: "We reply within 24 hours" }),
    defineField({ name: "phone", title: "Phone Number", type: "string", initialValue: "+91 98765 43210" }),
    defineField({ name: "phoneNote", title: "Phone Availability Note", type: "string", initialValue: "Mon – Sat, 9am – 6pm IST" }),
    defineField({ name: "address", title: "Workshop / Studio Address", type: "text", rows: 2, initialValue: "123 Green Valley Road, Jaipur, Rajasthan 302017, India" }),
    defineField({ name: "addressNote", title: "Location Tagline / Region", type: "string", initialValue: "Jaipur, Rajasthan, India" }),
    defineField({ name: "hours", title: "Studio Hours", type: "string", initialValue: "Mon - Sat: 9:00 AM - 6:00 PM (IST)" }),
    defineField({ name: "hoursNote", title: "Studio Hours Note", type: "string", initialValue: "Sunday: Closed for rest" }),
    defineField({ name: "mapEmbedUrl", title: "Google Map Embed URL (optional override)", type: "url" }),
    defineField({
      name: "socialLinks",
      title: "Social Links",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "platform", title: "Platform Name (e.g. Instagram, YouTube, Pinterest, Facebook)", type: "string" }),
            defineField({ name: "url", title: "Profile URL", type: "url" }),
            defineField({ name: "handle", title: "Handle (optional, e.g. @vanabamboo)", type: "string" }),
            defineField({ name: "iconImage", title: "Custom Icon Image (optional)", type: "image", options: { hotspot: true } }),
          ],
        },
      ],
    }),
    defineField({ name: "studioCta", title: "Visit Studio CTA", type: "heroSection" }),
    defineField({ name: "seo", title: "SEO", type: "seo" }),
  ],
});

export const policyPage = defineType({
  name: "policyPage",
  title: "Policy Page",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "slug", title: "Slug", type: "slug", options: { source: "title" }, validation: (Rule) => Rule.required() }),
    defineField({ name: "description", title: "Introduction", type: "text", rows: 3 }),
    defineField({ name: "menuOrder", title: "Sidebar Order", type: "number" }),
    defineField({ name: "lastUpdated", title: "Last Updated", type: "date" }),
    defineField({ name: "sections", title: "Sections", type: "array", of: [{ type: "policySection" }] }),
    defineField({ name: "seo", title: "SEO", type: "seo" }),
  ],
});


export const policyCenterSettings = defineType({
  name: "policyCenterSettings",
  title: "Policy Center Settings",
  type: "document",
  fields: [
    defineField({ name: "heroImage", title: "Shared Policy Hero Background Image", type: "image", options: { hotspot: true } }),
    defineField({ name: "heroImageAlt", title: "Hero Image Alt Text", type: "string" }),
  ],
  preview: { prepare: () => ({ title: "Policy Center Settings" }) },
});
