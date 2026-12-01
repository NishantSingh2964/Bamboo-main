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
import { material, product, productReview } from "./documents/product";
import { siteSettings } from "./documents/settings";
import { profilePageSettings } from "./documents/profile";
import { favoritesPageSettings } from "./documents/favorites";
import { vanaCoinsPageSettings } from "./documents/vana-coins";
import { buttonLink, faqItem, featureItem, heroSection, newsletterCta, policySection, reelItem, seo, testimonial, valueItem } from "./objects/shared";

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
    faqItem,
    policySection,
    siteSettings,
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
    favoritesPageSettings,
    aboutPage,
    faqPage,
    contactPage,
    policyPage,
    policyCenterSettings,
  ],
};

