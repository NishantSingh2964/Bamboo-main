"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import { requiredProductImageCount, validateProductImage, validateProductImages } from "@/lib/product-images";
import { getDiscountPercent, rupeesToPaise } from "@/lib/product-pricing";
import type { Category, Item, Occasion } from "@/lib/admin-types";

type ProductImageSelection = { file: File; previewUrl: string };

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function AddProductPage() {
  const request = useAdminApi();
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [mrp, setMrp] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [homepageCollection, setHomepageCollection] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0");
  const [categories, setCategories] = useState<Category[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [occasionIds, setOccasionIds] = useState<string[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [images, setImages] = useState<Array<ProductImageSelection | null>>(
    () => Array.from({ length: requiredProductImageCount }, () => null),
  );
  const imagePreviewUrls = useRef<Array<string | null>>(
    Array.from({ length: requiredProductImageCount }, () => null),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadCatalogOptions = useCallback(async () => {
    try {
      const [categoryResult, occasionResult] = await Promise.all([
        request<{ data: Category[] }>("/api/categories/manage"),
        request<{ data: Occasion[] }>("/api/occasions/manage"),
      ]);
      setCategories(categoryResult.data);
      setOccasions(occasionResult.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load product options.");
    } finally {
      setCategoriesLoading(false);
    }
  }, [request]);

  useEffect(() => {
    // Load available categories and occasions from the admin API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCatalogOptions();
  }, [loadCatalogOptions]);

  useEffect(() => () => {
    imagePreviewUrls.current.forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
  }, []);

  function chooseImage(index: number, event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const validationError = validateProductImage(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    const previousUrl = imagePreviewUrls.current[index];
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    const previewUrl = URL.createObjectURL(file);
    imagePreviewUrls.current[index] = previewUrl;
    setImages((current) => current.map((image, imageIndex) => (
      imageIndex === index ? { file, previewUrl } : image
    )));
    setError("");
  }

  function removeImage(index: number) {
    const previewUrl = imagePreviewUrls.current[index];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    imagePreviewUrls.current[index] = null;
    setImages((current) => current.map((image, imageIndex) => imageIndex === index ? null : image));
  }

  async function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedImages = images.filter((image): image is ProductImageSelection => image !== null);
    const imageValidationError = validateProductImages(selectedImages.map((image) => image.file), true);
    if (imageValidationError) {
      setError(imageValidationError);
      return;
    }

    const compareAtPriceInPaise = rupeesToPaise(mrp);
    const priceInPaise = rupeesToPaise(sellingPrice);
    const costPriceInPaise = rupeesToPaise(costPrice);
    if (compareAtPriceInPaise === null || priceInPaise === null || costPriceInPaise === null) {
      setError("Enter valid MRP, selling price, and cost price amounts.");
      return;
    }
    if (compareAtPriceInPaise < priceInPaise) {
      setError("MRP must be equal to or greater than the selling price.");
      return;
    }

    const formData = new FormData();
    formData.set("name", name.trim());
    formData.set("slug", slug.trim());
    formData.set("category", category);
    formData.set("description", description.trim());
    formData.set("priceInPaise", String(priceInPaise));
    formData.set("compareAtPriceInPaise", String(compareAtPriceInPaise));
    formData.set("costPriceInPaise", String(costPriceInPaise));
    formData.set("isPublished", String(isPublished));
    formData.set("homepageCollection", homepageCollection || "none");
    formData.set("stockQuantity", stockQuantity);
    formData.set("occasionIds", occasionIds.join(","));
    selectedImages.forEach(({ file }) => formData.append("images", file));

    setSaving(true);
    setError("");
    try {
      await request<{ data: Item }>("/api/items", {
        method: "POST",
        body: formData,
      });
      router.push("/products");
      router.refresh();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create the product.");
    } finally {
      setSaving(false);
    }
  }

  const mrpInPaise = rupeesToPaise(mrp);
  const sellingPriceInPaise = rupeesToPaise(sellingPrice);
  const discountPercent = getDiscountPercent(mrpInPaise, sellingPriceInPaise);
  const selectedImageCount = images.filter(Boolean).length;

  return (
    <div className="w-full">
      <PageHeading
        eyebrow="Catalog · New item"
        title="Add a product"
        description="Build your product listing, preview its gallery and offer, then choose where it appears in the store."
      />
      <form onSubmit={createProduct} className="product-form grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="admin-panel product-form-card p-5 sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#edf0e9] pb-4">
              <div>
                <p className="text-sm font-semibold">Product information</p>
                <p className="mt-1 text-xs text-muted">Start with the details customers use to find this item.</p>
              </div>
              <span className="rounded-full bg-[#f2f6ef] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">01 · Details</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold">
                Product name
                <input
                  required
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setSlug(slugify(event.target.value));
                  }}
                  className="admin-field mt-2"
                  placeholder="e.g. Bamboo serving tray"
                />
              </label>
              <label className="text-xs font-semibold">
                Product slug
                <input required value={slug} onChange={(event) => setSlug(event.target.value)} className="admin-field mt-2" placeholder="bamboo-serving-tray" />
              </label>
              <label className="text-xs font-semibold">
                Starting stock
                <input required type="number" min="0" max="100000" step="1" value={stockQuantity} onChange={(event) => setStockQuantity(event.target.value)} className="admin-field mt-2" placeholder="Units available" />
              </label>
              <label className="text-xs font-semibold">
                Category
                <select required disabled={categoriesLoading || categories.length === 0} value={category} onChange={(event) => setCategory(event.target.value)} className="admin-field mt-2">
                  <option value="">Select a category</option>
                  {categories.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}
                </select>
                {!categoriesLoading && categories.length === 0 && (
                  <Link href="/categories" className="mt-2 inline-block text-[11px] font-semibold text-primary underline">Create a category before adding products</Link>
                )}
              </label>
              <label className="text-xs font-semibold sm:col-span-2">
                Product description
                <textarea required rows={6} value={description} onChange={(event) => setDescription(event.target.value)} className="admin-field mt-2 resize-y" placeholder="Materials, dimensions, care, and the story behind this piece..." />
              </label>
            </div>
          </section>

          <section className="admin-panel product-form-card p-5 sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#edf0e9] pb-4">
              <div>
                <p className="font-serif text-xl font-semibold text-text">Pricing</p>
                <p className="mt-1 text-xs text-muted">Set the customer-facing offer and your internal cost.</p>
              </div>
              <span className="rounded-full bg-[#f2f6ef] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">02 · Pricing</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-xs font-semibold">
                Original price (MRP)
                <span className="mt-1 block text-[10px] font-normal text-muted">Displayed as the crossed-out price</span>
                <span className="relative mt-2 block">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                  <input required type="number" min="0" step="0.01" value={mrp} onChange={(event) => setMrp(event.target.value)} className="admin-field" style={{ paddingLeft: "2.5rem" }} placeholder="0.00" />
                </span>
              </label>
              <label className="text-xs font-semibold">
                Selling price
                <span className="mt-1 block text-[10px] font-normal text-muted">The price customers pay</span>
                <span className="relative mt-2 block">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                  <input required type="number" min="0" step="0.01" value={sellingPrice} onChange={(event) => setSellingPrice(event.target.value)} className="admin-field" style={{ paddingLeft: "2.5rem" }} placeholder="0.00" />
                </span>
              </label>
              <label className="text-xs font-semibold">
                Cost price
                <span className="mt-1 block text-[10px] font-normal text-muted">Private; never shown to shoppers</span>
                <span className="relative mt-2 block">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                  <input required type="number" min="0" step="0.01" value={costPrice} onChange={(event) => setCostPrice(event.target.value)} className="admin-field" style={{ paddingLeft: "2.5rem" }} placeholder="0.00" />
                </span>
              </label>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f8faf5] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-text">Customer discount</p>
                <p className="mt-1 text-[11px] text-muted">Calculated from MRP and selling price.</p>
              </div>
              {discountPercent === null
                ? <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-muted">No discount</span>
                : <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">{discountPercent}% OFF</span>}
            </div>
          </section>

          <section className="admin-panel product-form-card p-5 sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#edf0e9] pb-4">
              <div>
                <p className="font-serif text-xl font-semibold text-text">Gift occasions</p>
                <p className="mt-1 text-xs text-muted">Choose the moments this product is right for.</p>
              </div>
              <span className="rounded-full bg-[#f2f6ef] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">03 · Discovery</span>
            </div>
            <fieldset>
              <legend className="text-xs font-semibold">Select occasions <span className="font-normal text-muted">(optional; choose all that apply)</span></legend>
              {occasions.length > 0 ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {occasions.map((occasion) => (
                    <label key={occasion._id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-xs transition ${occasionIds.includes(occasion._id) ? "border-primary bg-[#f2f6ef] ring-1 ring-primary/15" : "border-[#e5e9e1] bg-white hover:border-primary/35"}`}>
                      <span
                        aria-hidden="true"
                        className="h-10 w-10 shrink-0 rounded-lg bg-cover bg-center"
                        style={occasion.imageUrl ? { backgroundImage: `url("${occasion.imageUrl}")` } : { backgroundColor: "#e9efe6" }}
                      />
                      <span className="min-w-0 flex-1 truncate font-semibold">{occasion.name}</span>
                      <input
                        type="checkbox"
                        checked={occasionIds.includes(occasion._id)}
                        onChange={(event) => setOccasionIds((current) => event.target.checked
                          ? [...current, occasion._id]
                          : current.filter((id) => id !== occasion._id))}
                        className="h-4 w-4 accent-primary"
                      />
                    </label>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-muted">
                  No occasions available. <Link href="/occasions" className="font-semibold text-primary underline">Create one</Link> or leave this product untagged.
                </p>
              )}
            </fieldset>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="admin-panel product-form-card product-gallery-card p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-serif text-xl font-semibold text-text">Product gallery</p>
                <p className="mt-1 text-xs leading-5 text-muted">Add each view to a slot. Image one is the storefront hero.</p>
              </div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${selectedImageCount === requiredProductImageCount ? "bg-emerald-100 text-emerald-800" : "bg-[#f2f6ef] text-primary"}`}>
                {selectedImageCount}/{requiredProductImageCount} selected
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: requiredProductImageCount }, (_, index) => {
                const image = images[index];
                const inputId = `product-gallery-image-${index + 1}`;
                return (
                  <div key={inputId} className="relative min-w-0">
                    <label
                      htmlFor={inputId}
                      className={`product-image-slot group block cursor-pointer overflow-hidden rounded-2xl border transition ${image ? "border-[#d7e2d4] bg-white shadow-sm" : "border-dashed border-[#b9cbb8] bg-[#f7faf4] hover:border-primary/65 hover:bg-[#eff5ec]"}`}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#edf2e9]">
                        {image ? (
                          <Image src={image.previewUrl} alt={`Product image ${index + 1}`} fill unoptimized sizes="(max-width: 640px) 45vw, 260px" className="object-cover transition-transform group-hover:scale-105" />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center text-primary/70">
                            <span className="text-2xl leading-none">＋</span>
                            <span className="mt-2 text-[10px] font-semibold">Add image</span>
                          </div>
                        )}
                        <span className={`absolute left-2 top-2 rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${index === 0 ? "bg-primary text-white" : "bg-white/90 text-text"}`}>
                          {index === 0 ? "Hero · 1" : `Image ${index + 1}`}
                        </span>
                      </div>
                      <p className="truncate px-2.5 py-2 text-[10px] text-muted" title={image?.file.name ?? "JPEG, PNG or WebP · max 5 MB"}>
                        {image?.file.name ?? "JPEG, PNG or WebP · max 5 MB"}
                      </p>
                      <input
                        id={inputId}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        aria-label={`Choose product image ${index + 1}${index === 0 ? ", hero image" : ""}`}
                        onChange={(event) => chooseImage(index, event)}
                        className="sr-only"
                      />
                    </label>
                    {image && (
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        aria-label={`Remove product image ${index + 1}`}
                        className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-white/95 text-sm font-bold text-text shadow-sm hover:bg-rose-50 hover:text-rose-700"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[10px] leading-4 text-muted">Upload images in the exact order they should appear. All four are required before publishing.</p>
          </section>
          <section className="admin-panel product-form-card p-5">
            <p className="font-serif text-lg font-semibold text-text">Visibility</p>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-[#edf0e9] bg-[#f8faf5] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-text">Live on storefront</p>
                <p className="mt-1 text-[10px] text-muted">{isPublished ? "Customers can see and buy this product." : "Hidden from the store and checkout."}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isPublished}
                aria-label="Live on storefront"
                onClick={() => {
                  setIsPublished((current) => !current);
                  if (isPublished) setHomepageCollection("");
                }}
                className={`relative h-7 w-12 rounded-full transition ${isPublished ? "bg-primary" : "bg-[#cbd5c9]"}`}
              >
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${isPublished ? "left-6" : "left-1"}`} />
              </button>
            </div>
            <label className="mt-4 block text-xs font-semibold">
              Homepage collection
              <select
                value={homepageCollection}
                disabled={!isPublished}
                onChange={(event) => setHomepageCollection(event.target.value)}
                className="admin-field mt-2"
              >
                <option value="">None</option>
                <option value="trending">Trending</option>
              </select>
              <span className="mt-1 block text-[10px] font-normal text-muted">Choose whether this product appears in the Trending section.</span>
            </label>
          </section>
          <section className="admin-panel product-form-card p-5">
            <p className="font-serif text-lg font-semibold text-text">Store preview</p>
            <p className="mt-1 truncate text-sm font-semibold text-text">{name || "Your product name"}</p>
            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-xl font-bold text-primary">₹{sellingPrice || "0"}</span>
              {mrp && Number(mrp) > Number(sellingPrice) && (
                <>
                  <span className="text-sm text-muted line-through">₹{mrp}</span>
                  {discountPercent !== null && <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">{discountPercent}% OFF</span>}
                </>
              )}
            </div>
            <p className="mt-3 border-t border-[#edf0e9] pt-3 text-[10px] leading-4 text-muted">Cost price is only available to admins. Shoppers see the selling price and any valid MRP discount.</p>
          </section>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700">{error}</p>}
          <div className="flex flex-col gap-3">
            <button disabled={saving} className="h-11 rounded-full bg-primary px-6 text-xs font-semibold text-white shadow-sm hover:bg-primary-deep disabled:opacity-50">
              {saving ? "Saving product…" : "Create product"}
            </button>
            <button type="button" onClick={() => router.push("/products")} className="h-10 rounded-full border border-[#dfe4da] bg-white px-5 text-xs font-semibold text-muted hover:bg-[#f8faf5]">
              Cancel
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
