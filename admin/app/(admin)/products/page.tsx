"use client";

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Icon } from "@/components/admin-shell";
import { PageHeading } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import { formatRupees } from "@/lib/format";
import { requiredProductImageCount, validateProductImages } from "@/lib/product-images";
import { rupeesToPaise } from "@/lib/product-pricing";
import type { Category, Item, Occasion } from "@/lib/admin-types";

const pageSize = 20;

export default function ProductsPage() {
  const request = useAdminApi();
  const [products, setProducts] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      const result = await request<ApiListResponse<Item>>(
        `/api/items/manage?limit=${pageSize}&offset=${offset}`,
      );
      setProducts(result.data);
      setTotal(result.pagination.total);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, [offset, request]);

  const loadCategories = useCallback(async () => {
    try {
      const [categoryResult, occasionResult] = await Promise.all([
        request<{ data: Category[] }>("/api/categories/manage"),
        request<{ data: Occasion[] }>("/api/occasions/manage"),
      ]);
      setCategories(categoryResult.data);
      setOccasions(occasionResult.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load categories.");
    }
  }, [request]);

  useEffect(() => {
    // The loader updates state only after its API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    // The loader updates state only after its API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories();
  }, [loadCategories]);

  const filterCategories = useMemo(
    () => [...new Set([...categories.map((item) => item.name), ...products.map((product) => product.category).filter(Boolean)])],
    [categories, products],
  );
  const visibleProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.slug} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesSearch && (!category || product.category === category);
  });

  async function deleteProduct(product: Item) {
    if (!window.confirm(`Permanently remove "${product.name}" from the catalog?`)) {
      return;
    }

    setError("");
    try {
      await request<void>(`/api/items/${product._id}`, { method: "DELETE" });
      setProducts((current) => current.filter((item) => item._id !== product._id));
      setTotal((current) => Math.max(0, current - 1));
      if (products.length === 1 && offset > 0) {
        setOffset((current) => Math.max(0, current - pageSize));
      }
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not remove this product.");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow={`Catalog · ${total} products`}
        title="Product listing"
        description="Manage the products stored in the VANA catalog."
        action={{ href: "/products/new", label: "Add product" }}
      />
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <section className="admin-panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#edf0e9] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <label className="relative w-full max-w-sm">
            <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 w-full rounded-full border border-[#e2e5dc] bg-white pl-9 pr-4 text-xs outline-none focus:border-primary/40"
              placeholder="Search this page..."
              aria-label="Search products on this page"
            />
          </label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-10 rounded-full border border-[#e2e5dc] bg-white px-3 text-xs text-muted"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {filterCategories.map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[1020px] border-collapse text-left">
            <thead>
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Occasions</th>
                <th className="px-4 py-4">Visibility</th>
                <th className="px-4 py-4">Pricing</th>
                <th className="px-4 py-4">Stock</th>
                <th className="px-4 py-4">Slug</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-muted">Loading products…</td></tr>
              ) : visibleProducts.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-muted">No products found on this page.</td></tr>
              ) : visibleProducts.map((product) => (
                <tr key={product._id} className="text-xs">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        role={product.imageUrl ? "img" : undefined}
                        aria-label={product.imageUrl ? product.name : undefined}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e9efe6] bg-cover bg-center"
                        style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl}")` } : undefined}
                      >
                        {!product.imageUrl && <Icon name="products" size={18} className="text-primary/75" />}
                      </div>
                      <div>
                        <p className="font-semibold">{product.name}</p>
                        <p className="mt-1 text-[10px] text-muted">{product.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-muted">{product.category || "—"}</td>
                  <td className="px-4 py-4 text-muted">
                    {(product.occasionIds ?? [])
                      .map((id) => occasions.find((occasion) => occasion._id === id)?.name)
                      .filter((name): name is string => Boolean(name))
                      .join(", ") || "—"}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${product.isPublished === false ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                      {product.isPublished === false ? "Hidden" : "Live"}
                    </span>
                    {(product.homepageCollection === "trending" || product.homepageCollection === "featured-products") && <span className="mt-1 block text-[9px] text-primary">Homepage trending</span>}
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-text">Sell {formatRupees(product.priceInPaise)}</p>
                    <p className="mt-1 text-[10px] text-muted">
                      MRP {product.compareAtPriceInPaise == null ? "—" : formatRupees(product.compareAtPriceInPaise)}
                      {" · "}Cost {product.costPriceInPaise == null ? "—" : formatRupees(product.costPriceInPaise)}
                    </p>
                  </td>
                  <td className="px-4 py-4">{typeof product.stockQuantity === "number" ? <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${product.stockQuantity <= 10 ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{product.stockQuantity} units</span> : <span className="text-muted">Not tracked</span>}</td>
                  <td className="px-4 py-4 text-muted">{product.slug}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setEditing(product)}
                      className="rounded-lg px-3 py-2 font-semibold text-primary hover:bg-[#edf2e9]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteProduct(product)}
                      className="rounded-lg px-3 py-2 font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-[#edf0e9] px-5 py-4 text-[10px] text-muted">
          <span>Showing {total === 0 ? 0 : offset + 1}–{Math.min(offset + products.length, total)} of {total}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={offset === 0 || loading}
              onClick={() => {
                setLoading(true);
                setOffset((current) => Math.max(0, current - pageSize));
              }}
              className="rounded-lg border border-[#e3e6dc] px-3 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={offset + pageSize >= total || loading}
              onClick={() => {
                setLoading(true);
                setOffset((current) => current + pageSize);
              }}
              className="rounded-lg border border-[#e3e6dc] px-3 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
      {editing && (
        <EditProductDialog
          item={editing}
          categories={categories}
          occasions={occasions}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setProducts((current) => current.map((item) => item._id === updated._id ? updated : item));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function EditProductDialog({
  item,
  categories,
  occasions,
  onClose,
  onSaved,
}: {
  item: Item;
  categories: Category[];
  occasions: Occasion[];
  onClose: () => void;
  onSaved: (item: Item) => void;
}) {
  const request = useAdminApi();
  const [name, setName] = useState(item.name);
  const [slug, setSlug] = useState(item.slug);
  const [category, setCategory] = useState(item.category);
  const [occasionIds, setOccasionIds] = useState(item.occasionIds ?? []);
  const [description, setDescription] = useState(item.description);
  const [price, setPrice] = useState((item.priceInPaise / 100).toFixed(2));
  const [mrp, setMrp] = useState(item.compareAtPriceInPaise == null ? "" : (item.compareAtPriceInPaise / 100).toFixed(2));
  const [costPrice, setCostPrice] = useState(item.costPriceInPaise == null ? "" : (item.costPriceInPaise / 100).toFixed(2));
  const [isPublished, setIsPublished] = useState(item.isPublished ?? true);
  const [homepageCollection, setHomepageCollection] = useState(
    item.homepageCollection === "featured-products" ? "trending" : item.homepageCollection ?? "",
  );
  const [stockQuantity, setStockQuantity] = useState(item.stockQuantity == null ? "" : String(item.stockQuantity));
  const [images, setImages] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function chooseImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    const validationError = validateProductImages(files, false);
    if (validationError) {
      setImages([]);
      setError(validationError);
      event.currentTarget.value = "";
      return;
    }

    setImages(files);
    setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const imageValidationError = validateProductImages(images, false);
    if (imageValidationError) {
      setError(imageValidationError);
      return;
    }

    const priceInPaise = rupeesToPaise(price);
    const compareAtPriceInPaise = mrp.trim() ? rupeesToPaise(mrp) : item.compareAtPriceInPaise;
    const costPriceInPaise = costPrice.trim() ? rupeesToPaise(costPrice) : item.costPriceInPaise;
    if (priceInPaise === null) {
      setError("Enter a valid selling price.");
      return;
    }
    if ((mrp.trim() && compareAtPriceInPaise === null) || (costPrice.trim() && costPriceInPaise === null)) {
      setError("Enter valid MRP and cost price amounts.");
      return;
    }
    if (compareAtPriceInPaise !== null && compareAtPriceInPaise !== undefined && compareAtPriceInPaise < priceInPaise) {
      setError("MRP must be equal to or greater than the selling price.");
      return;
    }

    const stockValue = stockQuantity.trim() ? Number(stockQuantity) : null;
    if (stockValue !== null && (!Number.isSafeInteger(stockValue) || stockValue < 0 || stockValue > 100000)) {
      setError("Enter a valid stock quantity.");
      return;
    }
    const fields = {
      name,
      slug,
      category,
      occasionIds,
      description,
      priceInPaise,
      isPublished,
      homepageCollection: homepageCollection || "none",
      ...(mrp.trim() && compareAtPriceInPaise !== null ? { compareAtPriceInPaise } : {}),
      ...(costPrice.trim() && costPriceInPaise !== null ? { costPriceInPaise } : {}),
      ...(stockValue === null ? {} : { stockQuantity: stockValue }),
    };
    const body = new FormData();
    if (images.length > 0) {
      for (const [key, value] of Object.entries(fields)) {
        body.set(key, String(value));
      }
      images.forEach((image) => body.append("images", image));
    }

    setSaving(true);
    setError("");
    try {
      const response = await request<{ data: Item }>(`/api/items/${item._id}`, {
        method: "PATCH",
        body: images.length > 0 ? body : JSON.stringify(fields),
      });
      onSaved(response.data);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update this product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#12261f]/45 p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="edit-product-title" className="admin-panel w-full max-w-xl p-6">
        <h2 id="edit-product-title" className="admin-display text-2xl">Edit product</h2>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold">Name<input required value={name} onChange={(event) => setName(event.target.value)} className="admin-field mt-2" /></label>
          <label className="text-xs font-semibold">Slug<input required value={slug} onChange={(event) => setSlug(event.target.value)} className="admin-field mt-2" /></label>
          <label className="text-xs font-semibold">Category
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="admin-field mt-2">
              <option value="">Uncategorized</option>
              {category && !categories.some((item) => item.name === category) && <option value={category}>{category} (legacy)</option>}
              {categories.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}
            </select>
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="text-xs font-semibold">Shop by occasion <span className="font-normal text-muted">(optional; choose all that apply)</span></legend>
            {occasions.length > 0 ? (
              <div className="mt-2 grid gap-2 rounded-xl border border-[#e5e9e1] bg-[#f8faf5] p-3 sm:grid-cols-2">
                {occasions.map((occasion) => (
                  <label key={occasion._id} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={occasionIds.includes(occasion._id)}
                      onChange={(event) => setOccasionIds((current) => event.target.checked
                        ? [...current, occasion._id]
                        : current.filter((id) => id !== occasion._id))}
                      className="h-4 w-4 accent-primary"
                    />
                    {occasion.name}
                  </label>
                ))}
              </div>
            ) : <p className="mt-2 text-xs text-muted">No occasions are available yet.</p>}
          </fieldset>
          <label className="text-xs font-semibold">Selling price (₹)<input required type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} className="admin-field mt-2" /></label>
          <label className="text-xs font-semibold">MRP (₹)<input type="number" min="0" step="0.01" value={mrp} onChange={(event) => setMrp(event.target.value)} className="admin-field mt-2" placeholder="Optional" /></label>
          <label className="text-xs font-semibold">Cost price (₹)<input type="number" min="0" step="0.01" value={costPrice} onChange={(event) => setCostPrice(event.target.value)} className="admin-field mt-2" placeholder="Admin only" /></label>
          <div className="flex items-center justify-between rounded-xl border border-[#edf0e9] bg-[#f8faf5] px-3 py-2 sm:col-span-2">
            <div>
              <p className="text-xs font-semibold">Live on storefront</p>
              <p className="mt-1 text-[10px] text-muted">{isPublished ? "Visible to shoppers." : "Hidden from shoppers."}</p>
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
          <label className="text-xs font-semibold sm:col-span-2">Homepage collection
            <select
              value={homepageCollection}
              disabled={!isPublished}
              onChange={(event) => setHomepageCollection(event.target.value)}
              className="admin-field mt-2"
            >
              <option value="">None</option>
              <option value="trending">Trending</option>
            </select>
          </label>
          <label className="text-xs font-semibold">Stock on hand<input type="number" min="0" max="100000" step="1" value={stockQuantity} onChange={(event) => setStockQuantity(event.target.value)} className="admin-field mt-2" placeholder="Leave blank to stop tracking" /></label>
          <label className="text-xs font-semibold sm:col-span-2">Description<textarea rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className="admin-field mt-2 resize-y" /></label>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold">
              Replace product gallery (optional)
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={chooseImages}
                className="mt-2 block w-full text-xs"
              />
            </label>
            <p className="mt-2 text-[11px] leading-5 text-muted">
              Current gallery: {item.imageUrls?.length ? item.imageUrls.length : item.imageUrl ? 1 : 0} image(s).
              Leave this empty to keep it, or select exactly {requiredProductImageCount} new images (up to 5 MB each).
            </p>
            {images.length > 0 && (
              <ol className="mt-2 grid gap-2 text-[11px] text-muted sm:grid-cols-2">
                {images.map((image, index) => (
                  <li key={`${image.name}-${index}`} className="truncate rounded-lg bg-[#f8faf5] px-3 py-2" title={image.name}>
                    Image {index + 1}{index === 0 ? " · Hero" : ""}: {image.name}
                  </li>
                ))}
              </ol>
            )}
          </div>
          {error && <p role="alert" className="text-xs text-rose-700 sm:col-span-2">{error}</p>}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="h-10 rounded-full border border-[#dfe4da] bg-white px-5 text-xs font-semibold text-muted">Cancel</button>
            <button disabled={saving} className="h-10 rounded-full bg-primary px-6 text-xs font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save changes"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
