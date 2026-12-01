"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/admin-shell";
import { PageHeading } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import { formatRupees } from "@/lib/format";
import type { Item } from "@/lib/admin-types";

const pageSize = 20;

export default function ProductsPage() {
  const request = useAdminApi();
  const [products, setProducts] = useState<Item[]>([]);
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
        `/api/items?limit=${pageSize}&offset=${offset}`,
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

  useEffect(() => {
    // The loader updates state only after its API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProducts();
  }, [loadProducts]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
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
            {categories.map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Price</th>
                <th className="px-4 py-4">Slug</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">Loading products…</td></tr>
              ) : visibleProducts.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">No products found on this page.</td></tr>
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
                  <td className="px-4 py-4 font-semibold">{formatRupees(product.priceInPaise)}</td>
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
  onClose,
  onSaved,
}: {
  item: Item;
  onClose: () => void;
  onSaved: (item: Item) => void;
}) {
  const request = useAdminApi();
  const [name, setName] = useState(item.name);
  const [slug, setSlug] = useState(item.slug);
  const [category, setCategory] = useState(item.category);
  const [description, setDescription] = useState(item.description);
  const [price, setPrice] = useState((item.priceInPaise / 100).toFixed(2));
  const [image, setImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priceInPaise = Math.round(Number(price) * 100);
    if (!Number.isSafeInteger(priceInPaise) || priceInPaise < 0) {
      setError("Enter a valid product price.");
      return;
    }

    const fields = { name, slug, category, description, priceInPaise };
    const body = new FormData();
    if (image) {
      for (const [key, value] of Object.entries(fields)) {
        body.set(key, String(value));
      }
      body.set("image", image);
    }

    setSaving(true);
    setError("");
    try {
      const response = await request<{ data: Item }>(`/api/items/${item._id}`, {
        method: "PATCH",
        body: image ? body : JSON.stringify(fields),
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
          <label className="text-xs font-semibold">Category<input value={category} onChange={(event) => setCategory(event.target.value)} className="admin-field mt-2" /></label>
          <label className="text-xs font-semibold">Price (₹)<input required type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} className="admin-field mt-2" /></label>
          <label className="text-xs font-semibold sm:col-span-2">Description<textarea rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className="admin-field mt-2 resize-y" /></label>
          <label className="text-xs font-semibold sm:col-span-2">Replace image (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} className="mt-2 block w-full text-xs" /></label>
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
