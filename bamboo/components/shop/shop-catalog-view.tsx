"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Filter,
  ChevronDown,
  ChevronUp,
  Heart,
  ShoppingCart,
  Star,
  LayoutGrid,
  List,
  Check,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";
import { useCart } from "@/components/cart/cart-provider";

export type ShopProduct = {
  id: string;
  name: string;
  slug: string;
  category: "Home Decor" | "Kitchen" | "Lifestyle" | "Accessories" | "Outdoor" | string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: string;
  isBestSeller?: boolean;
  image?: string;
};

// Default catalog products (images left empty as user will upload through CMS)
export const DEFAULT_SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: "prod-1",
    name: "Bamboo Table Lamp",
    slug: "bamboo-table-lamp",
    category: "Home Decor",
    price: 1999,
    originalPrice: 2499,
    rating: 4.8,
    reviewsCount: "1.2k reviews",
    isBestSeller: true,
    image: "",
  },
  {
    id: "prod-2",
    name: "Hanging Planter",
    slug: "hanging-planter",
    category: "Home Decor",
    price: 799,
    originalPrice: 999,
    rating: 4.6,
    reviewsCount: "856 reviews",
    image: "",
  },
  {
    id: "prod-3",
    name: "Bamboo Water Bottle",
    slug: "bamboo-water-bottle",
    category: "Lifestyle",
    price: 999,
    originalPrice: 1299,
    rating: 4.7,
    reviewsCount: "742 reviews",
    image: "",
  },
  {
    id: "prod-4",
    name: "Wooden Bookshelf",
    slug: "wooden-bookshelf",
    category: "Home Decor",
    price: 2499,
    originalPrice: 3199,
    rating: 4.8,
    reviewsCount: "620 reviews",
    image: "",
  },
  {
    id: "prod-5",
    name: "Bamboo Cutlery Set",
    slug: "bamboo-cutlery-set",
    category: "Kitchen",
    price: 599,
    originalPrice: 799,
    rating: 4.9,
    reviewsCount: "1.5k reviews",
    isBestSeller: true,
    image: "",
  },
  {
    id: "prod-6",
    name: "Airtight Storage Jar",
    slug: "storage-jar",
    category: "Kitchen",
    price: 849,
    originalPrice: 1099,
    rating: 4.7,
    reviewsCount: "430 reviews",
    image: "",
  },
  {
    id: "prod-7",
    name: "Bamboo Desk Organizer",
    slug: "bamboo-desk-organizer",
    category: "Accessories",
    price: 1299,
    originalPrice: 1699,
    rating: 4.8,
    reviewsCount: "512 reviews",
    image: "",
  },
  {
    id: "prod-8",
    name: "Woven Bamboo Basket",
    slug: "woven-bamboo-basket",
    category: "Home Decor",
    price: 1199,
    originalPrice: 1499,
    rating: 4.7,
    reviewsCount: "389 reviews",
    isBestSeller: true,
    image: "",
  },
  {
    id: "prod-9",
    name: "Bamboo Cutting Board",
    slug: "cutting-board",
    category: "Kitchen",
    price: 1499,
    originalPrice: 1899,
    rating: 4.9,
    reviewsCount: "890 reviews",
    image: "",
  },
  {
    id: "prod-10",
    name: "Bamboo Tea Tumblers (Set of 2)",
    slug: "bamboo-tea-tumblers",
    category: "Kitchen",
    price: 899,
    originalPrice: 1199,
    rating: 4.6,
    reviewsCount: "284 reviews",
    image: "",
  },
  {
    id: "prod-11",
    name: "Outdoor Bamboo Lantern",
    slug: "outdoor-bamboo-lantern",
    category: "Outdoor",
    price: 1799,
    originalPrice: 2299,
    rating: 4.8,
    reviewsCount: "450 reviews",
    image: "",
  },
  {
    id: "prod-12",
    name: "Bamboo Fiber Bento Box",
    slug: "bamboo-fiber-bento-box",
    category: "Lifestyle",
    price: 1099,
    originalPrice: 1399,
    rating: 4.7,
    reviewsCount: "670 reviews",
    isBestSeller: true,
    image: "",
  },
];

const DEFAULT_CATEGORIES = [
  { name: "Home Decor", count: 24 },
  { name: "Kitchen", count: 18 },
  { name: "Lifestyle", count: 12 },
  { name: "Accessories", count: 10 },
  { name: "Outdoor", count: 8 },
];

const SORT_OPTIONS = [
  { label: "Popularity", value: "popularity" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Newest First", value: "newest" },
  { label: "Best Rated", value: "rating" },
] as const;

const ITEMS_PER_PAGE = 9;

export function ShopCatalogView({
  products = DEFAULT_SHOP_PRODUCTS,
  categories = DEFAULT_CATEGORIES,
  initialCategory,
}: {
  products?: ShopProduct[];
  categories?: Array<{ name: string; count: number | string }>;
  initialCategory?: string;
}) {
  const { addItem } = useCart();
  const activeCategories = categories?.length ? categories : DEFAULT_CATEGORIES;
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    if (initialCategory) {
      const decoded = decodeURIComponent(initialCategory);
      const matched = activeCategories.find(
        (c) => c.name.toLowerCase() === decoded.toLowerCase()
      );
      return [matched ? matched.name : decoded];
    }
    return [];
  });

  useEffect(() => {
    if (initialCategory) {
      const decoded = decodeURIComponent(initialCategory);
      const matched = activeCategories.find(
        (c) => c.name.toLowerCase() === decoded.toLowerCase()
      );
      setSelectedCategories([matched ? matched.name : decoded]);
      setCurrentPage(1);
    }
  }, [initialCategory, activeCategories]);
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [selectedSort, setSelectedSort] = useState<string>("popularity");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [addedItemName, setAddedItemName] = useState<string | null>(null);

  // Accordion open/close states
  const [isCategoryOpen, setIsCategoryOpen] = useState(true);
  const [isPriceOpen, setIsPriceOpen] = useState(true);
  const [isSortOpen, setIsSortOpen] = useState(true);

  // Toggle wishlist heart
  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Toggle category checkboxes in sidebar
  const toggleCategoryCheckbox = (catName: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(catName)) {
        return prev.filter((c) => c !== catName);
      }
      return [...prev, catName];
    });
  };

  // Add to cart handler
  const handleAddToCart = (product: ShopProduct) => {
    addItem({
      slug: product.slug,
      name: product.name,
      price: product.price,
      category: product.category,
      image: product.image,
    });
    setAddedItemName(product.name);
    setTimeout(() => {
      setAddedItemName(null);
    }, 2500);
  };

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesName = p.name.toLowerCase().includes(q);
          const matchesCat = p.category.toLowerCase().includes(q);
          if (!matchesName && !matchesCat) {
            return false;
          }
        }

        // Sidebar category checkbox filter
        if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) {
          return false;
        }

        // Price filter
        if (p.price > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (selectedSort === "price-asc") return a.price - b.price;
        if (selectedSort === "price-desc") return b.price - a.price;
        if (selectedSort === "rating") return b.rating - a.rating;
        if (selectedSort === "newest") return b.id.localeCompare(a.id);
        // default popularity
        return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
      });
  }, [products, searchQuery, selectedCategories, maxPrice, selectedSort]);

  // Pagination & Display Slicing (9 cards per page)
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const currentPageSafe = Math.min(currentPage, totalPages);
  const startIndex = (currentPageSafe - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length);
  const paginatedProducts = useMemo(() => {
    return filteredProducts.slice(startIndex, endIndex);
  }, [filteredProducts, startIndex, endIndex]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setMaxPrice(5000);
    setSelectedSort("popularity");
    setCurrentPage(1);
  };

  return (
    <div className="relative py-12">
      {/* Toast Notification when product is added to cart */}
      {addedItemName && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white shadow-xl animate-in slide-in-from-bottom-4 duration-200">
          <Check className="h-4 w-4 text-accent" />
          <span>Added &ldquo;{addedItemName}&rdquo; to your cart!</span>
        </div>
      )}

      {/* =========================================================================
          MAIN CONTENT: Left Sidebar ("Filter By") + Right Product Grid (3 per row)
         ========================================================================= */}
      <Container className="grid gap-8 lg:grid-cols-[270px_1fr] items-start">
        {/* ----------------- LEFT SIDEBAR: "Filter By" (Refined Width to maximize card space) ----------------- */}
        <aside className="h-fit rounded-2xl border border-primary/10 bg-white p-5 shadow-xs lg:sticky lg:top-24">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-primary/10">
            <div className="flex items-center gap-2 text-text">
              <Filter className="h-5 w-5 text-primary stroke-[2.2]" />
              <h3 className="text-base font-bold text-text">Filter By</h3>
            </div>
            {(selectedCategories.length > 0 || maxPrice < 5000) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-accent transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>

          <div className="divide-y divide-primary/8">
            {/* Category Accordion */}
            <div className="py-4">
              <button
                type="button"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="flex w-full items-center justify-between text-sm font-bold text-text transition-colors hover:text-primary"
              >
                <span>Category</span>
                {isCategoryOpen ? (
                  <ChevronUp className="h-4 w-4 text-text/60" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-text/60" />
                )}
              </button>

              {isCategoryOpen && (
                <div className="mt-4 space-y-3">
                  {/* "All" Option - Selected by default */}
                  <label className="group flex cursor-pointer items-center justify-between text-sm text-text/80 hover:text-primary transition-colors select-none">
                    <span className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedCategories.length === 0}
                        onChange={() => {
                          setSelectedCategories([]);
                          setCurrentPage(1);
                        }}
                        className="h-4 w-4 rounded border-primary/30 accent-primary text-primary focus:ring-primary/20"
                      />
                      <span
                        className={cn(
                          "font-medium",
                          selectedCategories.length === 0 && "text-text font-semibold"
                        )}
                      >
                        All
                      </span>
                    </span>
                    <span className="text-xs text-muted">({products.length})</span>
                  </label>

                  {activeCategories.map((cat) => {
                    const isChecked = selectedCategories.includes(cat.name);
                    return (
                      <label
                        key={cat.name}
                        className="group flex cursor-pointer items-center justify-between text-sm text-text/80 hover:text-primary transition-colors select-none"
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCategoryCheckbox(cat.name)}
                            className="h-4 w-4 rounded border-primary/30 accent-primary text-primary focus:ring-primary/20"
                          />
                          <span className={cn("font-medium", isChecked && "text-text font-semibold")}>
                            {cat.name}
                          </span>
                        </span>
                        <span className="text-xs text-muted">
                          ({cat.count})
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Price Range Accordion with Slider */}
            <div className="py-4">
              <button
                type="button"
                onClick={() => setIsPriceOpen(!isPriceOpen)}
                className="flex w-full items-center justify-between text-sm font-bold text-text transition-colors hover:text-primary"
              >
                <span>Price Range</span>
                {isPriceOpen ? (
                  <ChevronUp className="h-4 w-4 text-text/60" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-text/60" />
                )}
              </button>

              {isPriceOpen && (
                <div className="mt-4 space-y-3">
                  <div className="relative py-1">
                    <input
                      type="range"
                      min={0}
                      max={5000}
                      step={100}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full accent-primary h-1.5 bg-leaf rounded-lg cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-center font-bold text-sm text-text">
                    ₹0 – ₹{maxPrice.toLocaleString("en-IN")}
                  </div>
                </div>
              )}
            </div>

            {/* Sort By Accordion with Radio Buttons */}
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex w-full items-center justify-between text-sm font-bold text-text transition-colors hover:text-primary"
              >
                <span>Sort By</span>
                {isSortOpen ? (
                  <ChevronUp className="h-4 w-4 text-text/60" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-text/60" />
                )}
              </button>

              {isSortOpen && (
                <div className="mt-4 space-y-1.5">
                  {SORT_OPTIONS.map((opt) => {
                    const isSelected = selectedSort === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSelectedSort(opt.value)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs sm:text-sm text-left transition-colors",
                          isSelected
                            ? "bg-leaf text-primary font-semibold"
                            : "text-text/75 hover:bg-leaf/40 font-medium"
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-4 w-4 place-items-center rounded-full border",
                            isSelected
                              ? "border-primary bg-primary text-white"
                              : "border-primary/40 bg-white"
                          )}
                        >
                          {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* ----------------- RIGHT COLUMN: Product Grid & Controls (3 Cards per Row, 9 per page) ----------------- */}
        <section>
          {/* Top Controls: Searchbar, Sort Dropdown, Grid/List view toggle */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Bar - expanded for computer screen, ending right before Sort By */}
            <div className="relative flex-1 w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search products..."
                className="w-full rounded-xl border border-primary/20 bg-white py-2 pl-9 pr-9 text-xs sm:text-sm text-text placeholder:text-muted/70 shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-text hover:bg-cream transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {/* Sort By dropdown pill */}
              <div className="relative">
                <select
                  value={selectedSort}
                  onChange={(e) => {
                    setSelectedSort(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded-xl border border-primary/20 bg-white py-2 pl-3.5 pr-8 text-xs sm:text-sm font-medium text-text shadow-xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      Sort By: {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              </div>

              {/* Grid / List View Toggle buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-lg transition-colors shadow-xs",
                    viewMode === "grid"
                      ? "bg-primary text-white"
                      : "border border-primary/15 bg-white text-muted hover:text-text"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-lg transition-colors shadow-xs",
                    viewMode === "list"
                      ? "bg-primary text-white"
                      : "border border-primary/15 bg-white text-muted hover:text-text"
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid (3 cards in a row on desktop, 9 cards per page) */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-primary/20 bg-white py-16 text-center">
              <p className="text-base font-semibold text-text">No products match your criteria</p>
              <p className="mt-1 text-sm text-muted">Try clearing some filters or searching for another category.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-full bg-primary px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            /* 3-column responsive grid matching user request */
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedProducts.map((product) => {
                const isLiked = wishlist.has(product.id);

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-primary/10 bg-white p-3.5 shadow-xs hover:shadow-md transition-all duration-200"
                  >
                    <div>
                      {/* Product Image Area with Badges */}
                      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#f5f1eb]">
                        {/* Best Seller Badge */}
                        {product.isBestSeller && (
                          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                            Best Seller
                          </span>
                        )}

                        {/* Wishlist Heart Button */}
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={isLiked ? "Remove from wishlist" : "Add to wishlist"}
                          className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow-xs backdrop-blur-xs transition-colors hover:bg-white"
                        >
                          <Heart
                            className={cn(
                              "h-4 w-4 transition-colors",
                              isLiked ? "fill-rose-500 text-rose-500" : "text-muted hover:text-text"
                            )}
                          />
                        </button>

                        {/* Product Image or Clean Placeholder */}
                        <Link href={`/products/${product.slug}`} className="block h-full w-full">
                          {product.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-primary/60 bg-[linear-gradient(135deg,#f8efe3,#fffaf1_52%,#e3d4bd)]">
                              Product image
                            </div>
                          )}
                        </Link>
                      </div>

                      {/* Product Info */}
                      <div className="pt-4 pb-1">
                        <Link href={`/products/${product.slug}`}>
                          <h4 className="text-base font-semibold leading-snug text-text hover:text-primary transition-colors line-clamp-1">
                            {product.name}
                          </h4>
                        </Link>

                        {/* Rating row: ★ 4.8 (1.2k reviews) */}
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-semibold text-text">{product.rating}</span>
                          <span className="text-muted text-[11px]">({product.reviewsCount})</span>
                        </div>

                        {/* Price row: ₹1,999 ₹2,499 */}
                        <div className="mt-2.5 flex items-baseline gap-2">
                          <span className="text-lg font-bold text-primary">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                          {product.originalPrice > product.price && (
                            <span className="text-xs sm:text-sm text-muted line-through font-normal">
                              ₹{product.originalPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Add to Cart CTA Button */}
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98]"
                    >
                      <ShoppingCart className="h-4 w-4 stroke-[2]" />
                      <span>Add to Cart</span>
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div className="space-y-4">
              {paginatedProducts.map((product) => {
                const isLiked = wishlist.has(product.id);

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-primary/10 bg-white p-4 shadow-xs hover:shadow-md transition-all duration-200"
                  >
                    <div className="relative aspect-square w-full sm:w-48 shrink-0 overflow-hidden rounded-xl bg-[#f5f1eb]">
                      {product.isBestSeller && (
                        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                          Best Seller
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow-xs backdrop-blur-xs transition-colors hover:bg-white"
                      >
                        <Heart
                          className={cn(
                            "h-4 w-4 transition-colors",
                            isLiked ? "fill-rose-500 text-rose-500" : "text-muted hover:text-text"
                          )}
                        />
                      </button>
                      <Link href={`/products/${product.slug}`} className="block h-full w-full">
                        {product.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-primary/60 bg-[linear-gradient(135deg,#f8efe3,#fffaf1_52%,#e3d4bd)]">
                            Product image
                          </div>
                        )}
                      </Link>
                    </div>

                    <div className="flex flex-1 flex-col justify-between py-1 w-full">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                          {product.category}
                        </span>
                        <Link href={`/products/${product.slug}`}>
                          <h4 className="mt-1 text-lg font-semibold text-text hover:text-primary transition-colors">
                            {product.name}
                          </h4>
                        </Link>
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-semibold text-text">{product.rating}</span>
                          <span className="text-muted text-[11px]">({product.reviewsCount})</span>
                        </div>
                        <div className="mt-2.5 flex items-baseline gap-2">
                          <span className="text-lg font-bold text-primary">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                          {product.originalPrice > product.price && (
                            <span className="text-sm text-muted line-through font-normal">
                              ₹{product.originalPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          className="flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 px-6 text-sm font-semibold text-white shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98]"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          <span>Add to Cart</span>
                        </button>
                        <Link
                          href={`/products/${product.slug}`}
                          className="rounded-xl border border-primary/20 px-4 py-2.5 text-sm font-medium text-text hover:bg-leaf/40 transition-colors"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPageSafe === 1}
                className="grid h-10 w-10 place-items-center rounded-xl border border-primary/15 bg-white text-sm font-medium text-text hover:bg-leaf disabled:opacity-40 shadow-xs"
              >
                &lt;
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-xl text-sm font-semibold shadow-xs transition-colors",
                    currentPageSafe === page
                      ? "bg-primary text-white"
                      : "border border-primary/15 bg-white text-text hover:bg-leaf"
                  )}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPageSafe === totalPages}
                className="grid h-10 w-10 place-items-center rounded-xl border border-primary/15 bg-white text-sm font-medium text-text hover:bg-leaf disabled:opacity-40 shadow-xs"
              >
                &gt;
              </button>
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
