"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Show, UserButton, useAuth } from "@clerk/nextjs";
import { Container } from "@/components/ui/container";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { useCart } from "@/components/cart/cart-provider";
import type { StoreCategory, StoreOccasion } from "@/lib/store-catalog";
// Icons from lucide-react
import { Search, ChevronDown, Menu, X, ArrowRight, UserRound } from "lucide-react";
// Icons from react-icons
import { FiShoppingBag, FiHeart, FiSearch } from "react-icons/fi";
import { RiLeafLine } from "react-icons/ri";

const trendingSearches = ["Bamboo Mug", "Serving Bowl", "Cutting Board", "Utensil Set", "Storage Jar"];

const navLinks = [
  { label: "Shop", href: "/shop", hasDropdown: true },
  { label: "Occasions", href: "/occasions", hasDropdown: true },
  { label: "Our Story", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

export function Navbar({
  minimal = false,
  transparentAtTop,
  logoImage,
  logoAlt,
  categories = [],
  occasions = [],
}: {
  minimal?: boolean;
  transparentAtTop?: boolean;
  logoImage?: unknown;
  logoAlt?: string;
  categories?: StoreCategory[];
  occasions?: StoreOccasion[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isShopHovered, setIsShopHovered] = useState(false);
  const [isOccasionMenuOpen, setIsOccasionMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const { items: cartItems, itemCount: cartCount, subtotal, setQuantity, removeItem } = useCart();

  const enableTransparent = transparentAtTop ?? (pathname === "/" || pathname === "/about" || pathname === "/shop" || pathname === "/contact" || pathname === "/journal");
  const isTransparent = enableTransparent && !isScrolled && !isSearchOpen;
  const searchPanelTop = !isScrolled && showAnnouncement && !minimal ? 108 : 76;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    setIsShopHovered(false);
    setIsOccasionMenuOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Top Announcement Bar - Kept Signature Brand Green */}
      {showAnnouncement && !minimal && (
        <div className="bg-primary px-4 py-2 text-xs font-medium text-leaf transition-all duration-300">
          <Container className="flex items-center justify-between gap-4">
            <div className="mx-auto flex items-center justify-center gap-2 text-center">
              <RiLeafLine className="h-3.5 w-3.5 text-accent animate-pulse" />
              <span>Complimentary shipping on orders over $75</span>
              <span className="hidden opacity-60 md:inline">•</span>
              <span className="hidden md:inline">100% Sustainable & Handcrafted Bamboo Homeware</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              aria-label="Dismiss announcement"
              className="text-leaf/70 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </Container>
        </div>
      )}

      {/* Main Navbar - Pure Transparent & No Lower Border / Blur at Top (0,0) */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isTransparent
            ? "bg-transparent border-b-0 border-transparent shadow-none"
            : isScrolled
              ? "border-b border-primary/15 bg-cream/95 backdrop-blur-md shadow-sm"
              : "border-b border-primary/10 bg-cream/90 backdrop-blur-sm"
        }`}
      >
        <Container className="flex h-[76px] items-center justify-between gap-6">
          {/* Left Branding: Logo + Subtitle */}
          <div className="flex items-center">
            <Link href="/" aria-label="VANA home" className="group flex h-14 items-center">
              {logoImage ? <CmsImageSlot image={logoImage} alt={logoAlt ?? "VANA"} label="VANA brand logo" className="h-12 w-40 rounded-none border-0 bg-transparent" imageClassName="object-contain object-left transition-opacity group-hover:opacity-80" /> : <RiLeafLine aria-label="VANA" className="h-8 w-8 text-primary transition-colors group-hover:text-accent" />}
            </Link>
          </div>

          {/* Center Navigation Links */}
          {!minimal && (
            <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
              {navLinks.map((item) => {
                const isActive =
                  pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

                const linkClasses = `flex items-center gap-1.5 transition-colors py-1 ${
                  isActive
                    ? "text-primary font-bold"
                    : "text-foreground hover:text-primary font-medium"
                }`;

                if (item.href === "/occasions") {
                  return (
                    <div
                      key={item.href}
                      className="relative py-4"
                      onMouseEnter={() => setIsOccasionMenuOpen(true)}
                      onMouseLeave={() => setIsOccasionMenuOpen(false)}
                    >
                      <Link
                        href={item.href}
                        className={linkClasses}
                        aria-haspopup="true"
                        aria-expanded={isOccasionMenuOpen}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isOccasionMenuOpen ? "rotate-180 text-primary" : isActive ? "text-primary" : "text-muted"
                          }`}
                        />
                      </Link>
                      {isOccasionMenuOpen && (
                        <div className="absolute left-1/2 top-full w-[320px] -translate-x-1/2 rounded-xl border border-primary/10 bg-white p-4 text-foreground shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
                          <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-muted">
                            Shop by Occasion
                          </p>
                          <div className="max-h-72 overflow-y-auto">
                            {occasions.map((occasion) => (
                              <Link
                                key={occasion._id}
                                href={`/occasions/${encodeURIComponent(occasion.slug)}`}
                                className="block rounded-lg p-2 transition-colors hover:bg-leaf"
                              >
                                <span className="block text-sm font-semibold">{occasion.name}</span>
                                <span className="block line-clamp-1 text-[11px] text-muted">
                                  {occasion.description || `${occasion.productCount} products for the occasion`}
                                </span>
                              </Link>
                            ))}
                            {occasions.length === 0 && (
                              <p className="px-2 py-2 text-xs text-muted">
                                No occasions are available yet.
                              </p>
                            )}
                          </div>
                          <Link
                            href="/occasions"
                            className="group mt-3 flex w-full items-center justify-between rounded-xl bg-primary px-4 py-3 text-left text-white shadow-[0_8px_18px_rgba(36,77,53,.2)] transition duration-200 hover:-translate-y-0.5 hover:bg-primary-deep hover:shadow-[0_12px_24px_rgba(36,77,53,.28)]"
                          >
                            <span><span className="block text-xs font-semibold">Explore all occasions</span><span className="mt-0.5 block text-[10px] font-normal text-white/70">Find a moment worth celebrating</span></span>
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 transition group-hover:bg-white/25"><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.hasDropdown) {
                  return (
                    <div
                      key={item.href}
                      className="relative py-4"
                      onMouseEnter={() => setIsShopHovered(true)}
                      onMouseLeave={() => setIsShopHovered(false)}
                    >
                      <Link href={item.href} className={linkClasses}>
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isShopHovered ? "rotate-180 text-primary" : isActive ? "text-primary" : "text-muted"
                          }`}
                        />
                      </Link>

                      {/* Dropdown Menu */}
                      {isShopHovered && (
                        <div className="absolute left-1/2 top-full w-[600px] -translate-x-1/2 rounded-xl border border-primary/10 bg-white p-6 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200 text-foreground">
                          <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                                Categories
                              </p>
                              <div className="space-y-1">
                                {categories.map((cat) => (
                                  <Link
                                    key={cat._id}
                                    href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                                    className="block rounded-lg p-2 hover:bg-leaf transition-colors group"
                                  >
                                    <div className="text-sm font-semibold text-foreground group-hover:text-primary">
                                      {cat.name}
                                    </div>
                                    <div className="text-[11px] text-muted line-clamp-1">
                                      {cat.description || "Browse this collection"}
                                    </div>
                                  </Link>
                                ))}
                                {categories.length === 0 && <p className="px-2 py-1 text-[11px] text-muted">No collections available yet.</p>}
                              </div>
                            </div>
                            <div className="space-y-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-muted">Shop by Occasion</p>
                              <div className="max-h-72 space-y-1 overflow-y-auto">
                                {occasions.map((occasion) => (
                                  <Link
                                    key={occasion._id}
                                    href={`/occasions/${encodeURIComponent(occasion.slug)}`}
                                    className="block rounded-lg p-2 transition-colors hover:bg-leaf"
                                  >
                                    <div className="text-sm font-semibold text-foreground">{occasion.name}</div>
                                    <div className="text-[11px] text-muted line-clamp-1">{occasion.description || `${occasion.productCount} products for the occasion`}</div>
                                  </Link>
                                ))}
                                {occasions.length === 0 && (
                                  <p className="px-2 py-1 text-[11px] text-muted">Occasion collections coming soon.</p>
                                )}
                              </div>
                              <Link href="/occasions" className="group mt-2 flex w-full items-center justify-between rounded-xl bg-primary px-4 py-3 text-left text-white shadow-[0_8px_18px_rgba(36,77,53,.2)] transition duration-200 hover:-translate-y-0.5 hover:bg-primary-deep hover:shadow-[0_12px_24px_rgba(36,77,53,.28)]">
                                <span><span className="block text-xs font-semibold">Explore all occasions</span><span className="mt-0.5 block text-[10px] font-normal text-white/70">Find a moment worth celebrating</span></span>
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 transition group-hover:bg-white/25"><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link key={item.href} href={item.href} className={linkClasses}>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right Action Icons */}
          {!minimal ? (
            <div className="flex items-center gap-2 text-foreground sm:gap-3">
              {/* Search Toggle Icon */}
              <button
                type="button"
                aria-label="Open search"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="grid h-10 w-10 place-items-center rounded-full border border-primary/10 bg-white/60 text-foreground shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:bg-white hover:text-primary hover:shadow-sm"
              >
                <Search className="h-5 w-5 stroke-[1.8]" />
              </button>

              <Show when="signed-in">
                <Link href="/favorites" aria-label="Your favorites" title="Your favorites" className="grid h-10 w-10 place-items-center rounded-full border border-primary/10 bg-white/60 text-foreground shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:bg-white hover:text-rose-600 hover:shadow-sm">
                  <FiHeart className="h-5 w-5" />
                </Link>
              </Show>

              {/* Cart Icon with Terracotta Badge */}
              <button
                type="button"
                aria-label={`Cart with ${cartCount} items`}
                onClick={() => {
                  if (!isLoaded) return;
                  if (!isSignedIn) {
                    router.push("/sign-in?redirect_url=%2Fcart");
                    return;
                  }
                  setIsCartDrawerOpen(true);
                }}
                disabled={!isLoaded}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-primary/10 bg-white/60 text-foreground shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:bg-white hover:text-primary hover:shadow-sm"
              >
                <FiShoppingBag className="h-5 w-5 stroke-[1.8]" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-white shadow-xs ring-2 ring-cream">
                    {cartCount}
                  </span>
                )}
              </button>

              <div className="hidden items-center gap-2 sm:flex">
                <Suspense fallback={null}>
                  <Show when="signed-out">
                    <Link
                      href="/sign-in"
                      className="rounded-full px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      Sign in
                    </Link>
                  </Show>
                  <Show when="signed-in">
                    <UserButton>
                      <UserButton.MenuItems>
                        <UserButton.Link
                          label="My account"
                          labelIcon={<UserRound className="h-4 w-4" />}
                          href="/profile"
                        />
                        <UserButton.Action label="manageAccount" />
                        <UserButton.Action label="signOut" />
                      </UserButton.MenuItems>
                    </UserButton>
                  </Show>
                </Suspense>
              </div>

              {/* Mobile Menu Toggle Button */}
              <button
                type="button"
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="grid h-10 w-10 place-items-center rounded-full border border-primary/10 bg-white/60 text-foreground shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:bg-white hover:text-primary hover:shadow-sm md:hidden"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          ) : (
            <Link
              href="/"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              Back to main site <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </Container>
      </header>

      {/* Expandable Quick Search Bar */}
      {isSearchOpen && (
        <div
          className={`border-b border-primary/10 bg-white/95 px-4 py-4 shadow-md backdrop-blur-md animate-in fade-in slide-in-from-top-1 ${enableTransparent ? "fixed left-0 right-0 z-30" : "sticky top-[84px] z-30"}`}
          style={enableTransparent ? { top: `${searchPanelTop}px` } : undefined}
        >
          <Container className="max-w-3xl">
            <form onSubmit={(event) => {
              event.preventDefault();
              const query = searchQuery.trim();
              router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
              setIsSearchOpen(false);
            }} className="relative flex items-center">
              <button type="submit" aria-label="Search" className="absolute left-4 grid h-6 w-6 place-items-center border-0 bg-transparent p-0 text-muted transition-colors hover:text-primary"><FiSearch className="h-5 w-5" /></button>
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bamboo homeware, mugs, bowls, storage..."
                className="w-full rounded-full border border-primary/20 bg-cream/50 py-3 pl-12 pr-10 text-sm font-medium text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 text-xs font-semibold text-muted hover:text-primary"
                >
                  Clear
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute right-4 text-muted hover:text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            {/* Trending Quick Suggestions */}
            <div className="mt-3 flex items-center gap-2 overflow-x-auto text-xs text-muted">
              <span className="font-semibold text-primary shrink-0">Popular:</span>
              {trendingSearches.map((term) => (
                <Link
                  key={term}
                  href={`/shop?search=${encodeURIComponent(term)}`}
                  onClick={() => setIsSearchOpen(false)}
                  className="rounded-full bg-leaf px-3 py-1 hover:bg-primary/10 hover:text-primary transition-colors shrink-0"
                >
                  {term}
                </Link>
              ))}
            </div>
          </Container>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-cream md:hidden animate-in fade-in slide-in-from-right duration-200">
          <div className="flex h-[76px] items-center justify-between px-6 border-b border-primary/10">
            <Link href="/" aria-label="VANA home" className="flex h-14 items-center">
              {logoImage ? <CmsImageSlot image={logoImage} alt={logoAlt ?? "VANA"} label="VANA brand logo" className="h-12 w-40 rounded-none border-0 bg-transparent" imageClassName="object-contain object-left" /> : <RiLeafLine aria-label="VANA" className="h-8 w-8 text-primary" />}
            </Link>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-primary/5 text-foreground"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
            <nav className="flex flex-col space-y-4">
              {navLinks.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-2xl font-serif py-2 border-b border-primary/10 flex items-center justify-between ${isActive ? "text-primary font-bold" : "text-foreground hover:text-primary"
                      }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-5 w-5 text-primary/40" />
                  </Link>
                );
              })}
            </nav>

            <div className="border-b border-primary/10 pb-6">
              <Suspense fallback={null}>
                <Show when="signed-out">
                  <Link
                    href="/sign-in"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex h-11 items-center justify-center rounded-full border border-primary/20 bg-white text-sm font-semibold text-foreground"
                  >
                    Log in
                  </Link>
                </Show>
                <Show when="signed-in">
                  <div className="flex justify-end">
                    <UserButton>
                      <UserButton.MenuItems>
                        <UserButton.Link
                          label="My account"
                          labelIcon={<UserRound className="h-4 w-4" />}
                          href="/profile"
                        />
                        <UserButton.Action label="manageAccount" />
                        <UserButton.Action label="signOut" />
                      </UserButton.MenuItems>
                    </UserButton>
                  </div>
                </Show>
              </Suspense>
            </div>

            <div className="pt-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Categories</p>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                    className="rounded-lg bg-white p-3 text-xs font-medium text-foreground shadow-sm hover:text-primary"
                  >
                    {cat.name}
                  </Link>
                ))}
                {categories.length === 0 && <p className="col-span-2 text-xs text-muted">No collections available yet.</p>}
              </div>
            </div>

            <div className="pt-2 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Shop by Occasion</p>
              <div className="grid grid-cols-2 gap-2">
                {occasions.map((occasion) => (
                  <Link
                    key={occasion._id}
                    href={`/occasions/${encodeURIComponent(occasion.slug)}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-lg bg-white p-3 text-xs font-medium text-foreground shadow-sm hover:text-primary"
                  >
                    {occasion.name}
                  </Link>
                ))}
                {occasions.length === 0 && (
                  <p className="col-span-2 text-xs text-muted">Occasion collections coming soon.</p>
                )}
              </div>
              <Link
                href="/occasions"
                onClick={() => setIsMobileMenuOpen(false)}
                className="group flex w-full items-center justify-between rounded-xl bg-primary px-4 py-3 text-left text-white shadow-md transition hover:bg-primary-deep"
              >
                <span><span className="block text-xs font-semibold">Explore all occasions</span><span className="mt-0.5 block text-[10px] font-normal text-white/70">Find a moment worth celebrating</span></span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15"><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            </div>
          </div>

          <div className="p-6 border-t border-primary/10 bg-leaf/60 flex items-center justify-between text-xs text-muted">
            <span>© VANA Bamboo Homeware</span>
            <Link href="/contact" className="font-semibold text-primary hover:underline">
              Help & Support
            </Link>
          </div>
        </div>
      )}

      {/* Slide-Over Quick Cart Drawer */}
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-text/35 backdrop-blur-sm animate-in fade-in">
          <div
            className="fixed inset-0"
            onClick={() => setIsCartDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-primary/10 bg-cream shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-primary/10 bg-leaf/70 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-primary/10 bg-white text-primary shadow-sm"><FiShoppingBag className="h-5 w-5" /></span>
                <div>
                  <h3 className="font-serif text-xl text-foreground">Your Cart</h3>
                  <p className="mt-0.5 text-xs text-muted">{cartCount} {cartCount === 1 ? "thoughtful find" : "thoughtful finds"}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-full border border-primary/10 bg-white/75 text-foreground transition-colors hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              {cartItems.length ? cartItems.map((item) => (
                <div key={item.slug} className="flex gap-4 rounded-2xl border border-primary/10 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                  <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl border border-primary/5 bg-gradient-to-br from-leaf to-cream font-serif text-xs font-semibold tracking-wider text-primary">
                    {item.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="truncate font-serif text-base font-semibold text-foreground">{item.name}</h4>
                        {item.category && <p className="text-xs text-muted">{item.category}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.slug)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="text-xs text-muted underline decoration-primary/20 underline-offset-4 transition-colors hover:text-primary"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className="text-sm font-bold text-primary">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                      <div className="inline-flex h-9 items-center rounded-full border border-primary/15 bg-cream text-xs">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          disabled={item.quantity <= 1}
                          onClick={() => setQuantity(item.slug, item.quantity - 1)}
                          className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-leaf hover:text-primary disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="min-w-5 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => setQuantity(item.slug, item.quantity + 1)}
                          className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-leaf hover:text-primary"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center shadow-sm">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-leaf text-primary"><FiShoppingBag className="h-5 w-5" /></span>
                  <p className="mt-4 font-serif text-xl text-text">Your cart is empty</p>
                  <p className="mt-2 text-sm text-muted">Add a bamboo favorite to get started.</p>
                </div>
              )}
            </div>

            {/* Subtotal and cart action */}
            <div className="space-y-4 border-t border-primary/10 bg-white p-5 sm:p-6">
              <div className="flex items-end justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="text-lg font-semibold text-primary">₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <p className="text-xs leading-5 text-muted">Taxes and shipping are calculated at checkout.</p>
              <Link
                href="/cart"
                onClick={() => setIsCartDrawerOpen(false)}
                className="flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-white shadow-md shadow-primary/15 transition-colors hover:bg-text"
              >
                View Cart <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}






