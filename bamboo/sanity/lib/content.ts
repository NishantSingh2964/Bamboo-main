import { client } from "@/sanity/lib/client";

export type CmsButton = {
  label?: string;
  href?: string;
  variant?: string;
};

export type CmsHero = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  image?: unknown;
  primaryCta?: CmsButton;
};

export type CmsFeature = {
  title?: string;
  description?: string;
};

export type CmsTestimonial = {
  quote?: string;
  name?: string;
  rating?: number;
};

export type CmsValue = {
  title?: string;
  description?: string;
  image?: unknown;
};

export type CmsProduct = {
  _id?: string;
  title?: string;
  slug?: { current?: string };
  price?: number;
  compareAtPrice?: number;
  shortDescription?: string;
  description?: unknown;
  materialsCare?: unknown;
  shippingReturns?: unknown;
  image?: unknown;
  images?: unknown[];
  cloudinaryImages?: Array<{ url?: string; alt?: string }>;
  isBestseller?: boolean;
  category?: { title?: string; slug?: { current?: string } };
  materials?: Array<{ title?: string }>;
  relatedProducts?: CmsProduct[];
};

export type CmsBlogPost = {
  _id?: string;
  title?: string;
  slug?: { current?: string };
  publishedAt?: string;
  excerpt?: string;
  mainImage?: unknown;
  heroImage?: unknown;
  body?: unknown;
  category?: { title?: string; slug?: { current?: string }; image?: unknown };
  author?: { name?: string; image?: unknown };
};

export type CmsBlogCategory = {
  _id?: string;
  title?: string;
  slug?: { current?: string };
  image?: unknown;
  description?: string;
};

export type CmsReel = {
  title?: string;
  handle?: string;
  thumbnail?: unknown;
  videoUrl?: string;
  duration?: string;
  views?: string;
  product?: {
    title?: string;
    slug?: { current?: string };
    price?: number;
  };
};

export type CmsReelsSection = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  instagramHandle?: string;
  instagramUrl?: string;
  reels?: CmsReel[];
};

export type CmsProductCategory = {
  _id?: string;
  title?: string;
  slug?: { current?: string };
  description?: string;
  image?: unknown;
  productCount?: string;
  calculatedProductCount?: number;
};

export type CmsCategoryCard = {
  name?: string;
  description?: string;
  image?: unknown;
  productCount?: string;
};

export type CmsCategoriesSection = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  featuredCategories?: CmsProductCategory[];
  categories?: CmsCategoryCard[];
};

export type CmsFaqItem = {
  question?: string;
  answer?: string;
  category?: { title?: string };
};

export type CmsFaqBox = {
  title?: string;
  subtitle?: string;
  description?: string;
  buttonLabel?: string;
  buttonHref?: string;
};

export type CmsFaqSection = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  items?: CmsFaqItem[];
  supportBox?: CmsFaqBox;
  secondaryBox?: CmsFaqBox;
};

export type CmsNewsletterCta = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  image?: unknown;
  buttonText?: string;
  placeholder?: string;
  disclaimer?: string;
  primaryCta?: CmsButton;
};

export type HomePageContent = {
  hero?: CmsHero;
  featureStrip?: CmsFeature[];
  storyTeaser?: CmsHero;
  testimonials?: CmsTestimonial[];
  newsletterCta?: CmsHero;
  reelsSection?: CmsReelsSection;
  categoriesSection?: CmsCategoriesSection;
  faqSection?: CmsFaqSection;
  newsletterSection?: CmsNewsletterCta;
};

export type ShopPageContent = {
  hero?: CmsHero;
  featureStrip?: CmsFeature[];
  resultsLabel?: string;
  newsletterSection?: CmsNewsletterCta;
};

export type CartPageContent = {
  hero?: CmsHero;
  title?: string;
};

export type CheckoutPageContent = {
  hero?: CmsHero;
};

export type VanaCoinsPageContent = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  coinImage?: unknown;
  coinBalanceTitle?: string;
  earningRateCoins?: number;
  earningSpendAmount?: number;
  expiryMonths?: number;
  earnTitle?: string;
  earnDescription?: string;
  useTitle?: string;
  useDescription?: string;
  coinsPerRupee?: number;
  maxOrderDiscountPercent?: number;
  expiryNote?: string;
  redemptionNote?: string;
  activityTitle?: string;
};

export type ProfilePageContent = {
  heroImage?: unknown;
  heroImageAlt?: string;
};

export type CmsCreatorImageItem = {
  image?: unknown;
  tag?: string;
  title?: string;
  description?: string;
};

export type CmsCreatorsSection = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  mainImage?: CmsCreatorImageItem;
  secondaryImageTop?: CmsCreatorImageItem;
  secondaryImageBottom?: CmsCreatorImageItem;
  stats?: Array<{
    value?: string;
    label?: string;
  }>;
  bottomBanner?: {
    heading?: string;
    description?: string;
    buttonLabel?: string;
    buttonHref?: string;
  };
};

export type CmsMilestoneItem = {
  year?: string;
  title?: string;
  description?: string;
  tag?: string;
};

export type CmsTimelineSection = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  milestones?: CmsMilestoneItem[];
};

export type CmsTeamSection = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  videoUrl?: string;
  founderName?: string;
  founderTitle?: string;
  founderBio?: string;
  founderImage?: unknown;
};

export type AboutPageContent = {
  hero?: CmsHero;
  featureStrip?: CmsFeature[];
  storySection?: CmsHero;
  timelineSection?: CmsTimelineSection;
  creatorsSection?: CmsCreatorsSection;
  valuesIntro?: string;
  values?: CmsValue[];
  teamSection?: CmsTeamSection;
  journeyCta?: CmsHero;
};

export type ProductDetailSettings = {
  relatedProductsTitle?: string;
  featureStrip?: CmsFeature[];
  promiseTitle?: string;
  promiseText?: string;
};

export type CmsSocialLink = {
  platform?: string;
  url?: string;
  handle?: string;
  iconImage?: unknown;
};

export type ContactPageContent = {
  hero?: CmsHero;
  featureStrip?: CmsFeature[];
  formEyebrow?: string;
  formTitle?: string;
  formIntro?: string;
  detailsEyebrow?: string;
  detailsTitle?: string;
  email?: string;
  emailNote?: string;
  phone?: string;
  phoneNote?: string;
  address?: string;
  addressNote?: string;
  hours?: string;
  hoursNote?: string;
  mapEmbedUrl?: string;
  socialLinks?: CmsSocialLink[];
  studioCta?: CmsHero;
};

export type JournalPageContent = {
  hero?: CmsHero;
  heading?: string;
  description?: string;
  image?: unknown;
  featuredPost?: CmsBlogPost;
};

export async function getHomePageContent(): Promise<HomePageContent | null> {
  try {
    return await client.fetch<HomePageContent | null>(
      `*[_type == "homePage"] | order(_updatedAt desc)[0]{
        hero,
        featureStrip,
        storyTeaser,
        testimonials,
        newsletterCta,
        reelsSection{
          eyebrow,
          heading,
          description,
          instagramHandle,
          instagramUrl,
          reels[]{
            title,
            handle,
            thumbnail,
            videoUrl,
            duration,
            views,
            product->{
              title,
              slug,
              price
            }
          }
        },
        categoriesSection{
          eyebrow,
          heading,
          description,
          featuredCategories[]->{
            _id,
            title,
            slug,
            description,
            image,
            productCount,
            "calculatedProductCount": count(*[_type == "product" && references(^._id)])
          },
          categories[]{
            name,
            description,
            image,
            productCount
          }
        },
        faqSection{
          eyebrow,
          heading,
          description,
          items[]{
            question,
            answer,
            category->{
              title
            }
          },
          supportBox{
            title,
            subtitle,
            description,
            buttonLabel,
            buttonHref
          },
          secondaryBox{
            title,
            subtitle,
            description,
            buttonLabel,
            buttonHref
          }
        },
        newsletterSection{
          eyebrow,
          heading,
          description,
          image,
          buttonText,
          placeholder,
          disclaimer,
          primaryCta
        }
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (homePage):", error);
    return null;
  }
}

export async function getShopPageContent(): Promise<ShopPageContent | null> {
  try {
    return await client.fetch<ShopPageContent | null>(
      `*[_type == "shopPage"] | order(_updatedAt desc)[0]{
        hero,
        featureStrip,
        resultsLabel
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (shopPage):", error);
    return null;
  }
}

export async function getCartPageContent(): Promise<CartPageContent | null> {
  try {
    return await client.fetch<CartPageContent | null>(
      `*[_type == "cartPageSettings"] | order(_updatedAt desc)[0]{
        title,
        hero
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (cartPageSettings):", error);
    return null;
  }
}

export async function getCheckoutPageContent(): Promise<CheckoutPageContent | null> {
  try {
    return await client.fetch<CheckoutPageContent | null>(
      `*[_type == "checkoutPageSettings"] | order(_updatedAt desc)[0]{
        hero
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (checkoutPageSettings):", error);
    return null;
  }
}

export async function getVanaCoinsPageContent(): Promise<VanaCoinsPageContent | null> {
  try {
    return await client.fetch<VanaCoinsPageContent | null>(
      `*[_type == "vanaCoinsPageSettings"] | order(_updatedAt desc)[0]{
        eyebrow,
        heading,
        description,
        coinImage,
        coinBalanceTitle,
        earningRateCoins,
        earningSpendAmount,
        expiryMonths,
        earnTitle,
        earnDescription,
        useTitle,
        useDescription,
        coinsPerRupee,
        maxOrderDiscountPercent,
        expiryNote,
        redemptionNote,
        activityTitle
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (vanaCoinsPageSettings):", error);
    return null;
  }
}

export async function getProfilePageContent(): Promise<ProfilePageContent | null> {
  try {
    return await client.fetch<ProfilePageContent | null>(
      `*[_type == "profilePageSettings"] | order(_updatedAt desc)[0]{
        heroImage,
        heroImageAlt
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (profilePageSettings):", error);
    return null;
  }
}

export async function getAboutPageContent(): Promise<AboutPageContent | null> {
  try {
    return await client.fetch<AboutPageContent | null>(
      `*[_type == "aboutPage"] | order(_updatedAt desc)[0]{
        hero,
        featureStrip,
        storySection,
        timelineSection{
          eyebrow,
          heading,
          description,
          milestones[]{
            year,
            title,
            description,
            tag
          }
        },
        creatorsSection{
          eyebrow,
          heading,
          description,
          mainImage{
            image,
            tag,
            title,
            description
          },
          secondaryImageTop{
            image,
            tag,
            title,
            description
          },
          secondaryImageBottom{
            image,
            tag,
            title,
            description
          },
          stats[]{
            value,
            label
          },
          bottomBanner{
            heading,
            description,
            buttonLabel,
            buttonHref
          }
        },
        valuesIntro,
        values[]{
          title,
          description,
          image
        },
        teamSection{
          eyebrow,
          heading,
          description,
          videoUrl,
          founderName,
          founderTitle,
          founderBio,
          founderImage
        },
        journeyCta
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (aboutPage):", error);
    return null;
  }
}

export async function getProductDetailSettings(): Promise<ProductDetailSettings | null> {
  try {
    return await client.fetch<ProductDetailSettings | null>(
      `*[_type == "productDetailPageSettings"] | order(_updatedAt desc)[0]{
        relatedProductsTitle,
        featureStrip,
        promiseTitle,
        promiseText
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (productDetailPageSettings):", error);
    return null;
  }
}

export async function getContactPageContent(): Promise<ContactPageContent | null> {
  try {
    return await client.fetch<ContactPageContent | null>(
      `*[_type == "contactPage"] | order(_updatedAt desc)[0]{
        hero,
        featureStrip,
        formEyebrow,
        formTitle,
        formIntro,
        detailsEyebrow,
        detailsTitle,
        email,
        emailNote,
        phone,
        phoneNote,
        address,
        addressNote,
        hours,
        hoursNote,
        mapEmbedUrl,
        socialLinks[]{
          platform,
          url,
          handle,
          iconImage
        },
        studioCta
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (contactPage):", error);
    return null;
  }
}

export async function getJournalPageContent(): Promise<JournalPageContent | null> {
  try {
    return await client.fetch<JournalPageContent | null>(
      `*[_type == "journalPage"] | order(_updatedAt desc)[0]{
        hero,
        heading,
        description,
        image,
        featuredPost->{
          _id,
          title,
          slug,
          publishedAt,
          excerpt,
          mainImage,
          category->{title},
          author->{name, image}
        }
      }`,
    );
  } catch (error) {
    console.warn("Sanity fetch error (journalPage):", error);
    return null;
  }
}

export async function getAllProductCategories(): Promise<CmsProductCategory[]> {
  try {
    const res = await client.fetch<CmsProductCategory[] | null>(
      `*[_type == "productCategory"] | order(title asc){
        _id,
        title,
        slug,
        description,
        image,
        productCount,
        "calculatedProductCount": count(*[_type == "product" && references(^._id)])
      }`,
    );
    return res ?? [];
  } catch (error) {
    console.warn("Sanity fetch error (getAllProductCategories):", error);
    return [];
  }
}

export async function getAllProducts(): Promise<CmsProduct[]> {
  try {
    const res = await client.fetch<CmsProduct[] | null>(
      `*[_type == "product"] | order(_createdAt desc){
        _id,
        title,
        slug,
        price,
        compareAtPrice,
        shortDescription,
        image,
        images,
        cloudinaryImages,
        isBestseller,
        category->{title},
        materials[]->{title}
      }`,
    );
    return res ?? [];
  } catch (error) {
    console.warn("Sanity fetch error (getAllProducts):", error);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<CmsProduct | null> {
  try {
    return await client.fetch<CmsProduct | null>(
      `*[_type == "product" && slug.current == $slug] | order(_updatedAt desc)[0]{
        _id,
        title,
        slug,
        price,
        compareAtPrice,
        shortDescription,
        description,
        materialsCare,
        shippingReturns,
        image,
        images,
        cloudinaryImages,
        isBestseller,
        category->{title, slug},
        materials[]->{title},
        relatedProducts[]->{_id, title, slug, price, compareAtPrice, shortDescription, image, cloudinaryImages, isBestseller, category->{title}}
      }`,
      { slug },
    );
  } catch (error) {
    console.warn(`Sanity fetch error (getProductBySlug - ${slug}):`, error);
    return null;
  }
}

export async function getBlogPosts(): Promise<CmsBlogPost[]> {
  try {
    const res = await client.fetch<CmsBlogPost[] | null>(
      `*[_type == "blogPost"] | order(publishedAt desc){
        _id,
        title,
        slug,
        publishedAt,
        excerpt,
        "mainImage": coalesce(heroImage, mainImage),
        category->{
          title,
          slug,
          image
        },
        author->{name, image}
      }`,
    );
    return res ?? [];
  } catch (error) {
    console.warn("Sanity fetch error (getBlogPosts):", error);
    return [];
  }
}

export async function getBlogCategories(): Promise<CmsBlogCategory[]> {
  try {
    const res = await client.fetch<CmsBlogCategory[] | null>(
      `*[_type == "blogCategory"] | order(title asc){
        _id,
        title,
        slug,
        image,
        description
      }`,
    );
    return res ?? [];
  } catch (error) {
    console.warn("Sanity fetch error (getBlogCategories):", error);
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<CmsBlogPost | null> {
  try {
    return await client.fetch<CmsBlogPost | null>(
      `*[_type == "blogPost" && slug.current == $slug] | order(_updatedAt desc)[0]{
        _id,
        title,
        slug,
        publishedAt,
        excerpt,
        "heroImage": coalesce(heroImage, mainImage),
        body,
        category->{title, slug, image},
        author->{name, image}
      }`,
      { slug },
    );
  } catch (error) {
    console.warn(`Sanity fetch error (getBlogPostBySlug - ${slug}):`, error);
    return null;
  }
}
export type CmsPolicyBlock = {
  _key?: string;
  style?: string;
  listItem?: string;
  children?: Array<{ text?: string }>;
};
export type CmsPolicySection = { _key?: string; title?: string; body?: CmsPolicyBlock[] };
export type CmsPolicyPage = { title?: string; description?: string; slug?: { current?: string }; menuOrder?: number; lastUpdated?: string; sections?: CmsPolicySection[] };

export async function getPolicyPages(): Promise<CmsPolicyPage[]> {
  try {
    return (await client.fetch<CmsPolicyPage[] | null>(`*[_type == "policyPage"] | order(menuOrder asc, title asc){title, description, slug, menuOrder, lastUpdated, sections[]{_key, title, body[]{_key, style, listItem, children[]{text}}}}`)) ?? [];
  } catch (error) {
    console.warn("Sanity fetch error (policyPage):", error);
    return [];
  }
}


export type PolicyCenterSettings = { heroImage?: unknown; heroImageAlt?: string };
export async function getPolicyCenterSettings(): Promise<PolicyCenterSettings | null> {
  try { return await client.fetch<PolicyCenterSettings | null>(`*[_type == "policyCenterSettings"] | order(_updatedAt desc)[0]{heroImage, heroImageAlt}`); }
  catch (error) { console.warn("Sanity fetch error (policyCenterSettings):", error); return null; }
}

export type SiteBrandSettings = { logoImage?: unknown; logoImageAlt?: string };
export async function getSiteBrandSettings(): Promise<SiteBrandSettings | null> {
  try { return await client.fetch<SiteBrandSettings | null>(`*[_type == "siteSettings"] | order(_updatedAt desc)[0]{logoImage, logoImageAlt}`); }
  catch (error) { console.warn("Sanity fetch error (siteSettings brand logo):", error); return null; }
}
