export type Product = {
  name: string;
  slug: string;
  category: string;
  price: string;
  rating: string;
  material: string;
  currentPrice?: number;
  originalPrice?: number;
};

export const navItems = [
  { label: "Shop", href: "/shop" },
  { label: "Our Story", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

export const posts = [
  {
    title: "The Ultimate Guide to Caring for Your Bamboo Homeware",
    slug: "care-for-bamboo-homeware",
    date: "April 12, 2026",
    category: "Care Guides",
  },
  { title: "How to Clean Bamboo Products", slug: "how-to-clean-bamboo-products", date: "April 18, 2026", category: "Care Guides" },
  { title: "Behind the Scenes of Our Finish", slug: "behind-the-scenes-finish", date: "May 2, 2026", category: "Behind the Scenes" },
  { title: "Our Sourcing Journey", slug: "our-sourcing-journey", date: "May 11, 2026", category: "Sustainability" },
  { title: "5 Ways to Style Bamboo in Your Home", slug: "style-bamboo-home", date: "May 26, 2026", category: "Home" },
  { title: "Small Changes, Big Impact", slug: "small-changes-big-impact", date: "June 4, 2026", category: "Sustainability" },
];

export const footerGroups = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/shop" },
      { label: "Bestsellers", href: "/shop" },
      { label: "New Arrivals", href: "/shop" },
      { label: "Sale", href: "/shop" },
    ],
  },
  {
    title: "Our Company",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Journal", href: "/journal" },
      { label: "Testimonials", href: "/#testimonials" },
      { label: "FAQs", href: "/faq" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping & Returns", href: "/shipping-returns" },
      { label: "Contact", href: "/contact" },
      { label: "Terms & Privacy", href: "/policies/privacy-policy" },
    ],
  },
];

export const faqs = [
  { question: "How can I place an order?", answer: "Choose your items, add them to cart, and proceed through checkout." },
  { question: "Can I change or cancel my order?", answer: "Contact us as soon as possible. We can help before the order ships." },
  { question: "When will my order ship?", answer: "Most orders leave our studio within 1-2 business days." },
  { question: "Do you offer international shipping?", answer: "International shipping can be enabled by region from the admin setup." },
  { question: "How do I care for my bamboo products?", answer: "Wash gently by hand, dry fully, and avoid soaking for long periods." },
];
