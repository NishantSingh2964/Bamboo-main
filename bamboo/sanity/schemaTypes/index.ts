import { type SchemaTypeDefinition } from "sanity";
import { author, blogCategory, blogPost, journalPage } from "./documents/blog";
import { faqCategory } from "./documents/faq";
import {
  aboutPage,
  cartPageSettings,
  checkoutPageSettings,
  contactPage,
  faqPage,
  homePage,
  policyPage,
  policyCenterSettings,
  productDetailPageSettings,
  shopPage,
} from "./documents/pages";
import { material, product, productCategory, productReview } from "./documents/product";
import { siteSettings } from "./documents/settings";
import { profilePageSettings } from "./documents/profile";
import { vanaCoinsPageSettings } from "./documents/vana-coins";
import { buttonLink, categoryCard, faqItem, featureItem, heroSection, newsletterCta, policySection, reelItem, seo, testimonial, valueItem } from "./objects/shared";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    seo,
    buttonLink,
    heroSection,
    newsletterCta,
    featureItem,
    valueItem,
    testimonial,
    reelItem,
    categoryCard,
    faqItem,
    policySection,
    siteSettings,
    productCategory,
    material,
    product,
    productReview,
    blogCategory,
    author,
    blogPost,
    journalPage,
    faqCategory,
    homePage,
    shopPage,
    productDetailPageSettings,
    cartPageSettings,
    checkoutPageSettings,
    vanaCoinsPageSettings,
    profilePageSettings,
    aboutPage,
    faqPage,
    contactPage,
    policyPage,
    policyCenterSettings,
  ],
};



