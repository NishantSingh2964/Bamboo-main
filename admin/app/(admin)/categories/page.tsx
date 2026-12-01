"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Icon } from "@/components/admin-shell";
import { PageHeading } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { Category } from "@/lib/admin-types";

const maxImageSize = 5 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function CategoriesPage() {
  const request = useAdminApi();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<Category | "new" | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      const result = await request<{ data: Category[] }>("/api/categories/manage");
      setCategories(result.data);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    // Load only after the admin API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories();
  }, [loadCategories]);

  async function toggleVisibility(category: Category) {
    setError("");
    try {
      const result = await request<{ data: Category }>(`/api/categories/${category._id}`, {
        method: "PATCH",
        body: JSON.stringify({ showOnStorefront: !category.showOnStorefront }),
      });
      setCategories((current) => current.map((item) => item._id === category._id ? result.data : item));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update category visibility.");
    }
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`Delete "${category.name}"? This cannot be undone.`)) return;
    setError("");
    try {
      await request<void>(`/api/categories/${category._id}`, { method: "DELETE" });
      setCategories((current) => current.filter((item) => item._id !== category._id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this category.");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow={`Catalog · ${categories.length} categories`}
        title="Categories"
        description="Create custom product categories and choose which ones appear in the storefront."
      />
      <div className="-mt-3 mb-5 flex justify-end">
        <button type="button" onClick={() => setEditor("new")} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-white shadow-sm hover:bg-primary-deep">
          <Icon name="add" size={16} />Add category
        </button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <section className="admin-panel overflow-hidden">
        <div className="border-b border-[#edf0e9] px-5 py-4">
          <p className="text-sm font-semibold">Store categories</p>
          <p className="mt-1 text-xs text-muted">Visible categories appear on the home page, shop filters, and navigation.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr>
                <th className="px-5 py-4">Category</th>
                <th className="px-4 py-4">Products</th>
                <th className="px-4 py-4">Storefront</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">Loading categories…</td></tr>
              ) : categories.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">No categories yet. Add one to start organizing products.</td></tr>
              ) : categories.map((category) => (
                <tr key={category._id} className="text-xs">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        role={category.imageUrl ? "img" : undefined}
                        aria-label={category.imageUrl ? `${category.name} category image` : undefined}
                        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e9efe6] bg-cover bg-center"
                        style={category.imageUrl ? { backgroundImage: `url("${category.imageUrl}")` } : undefined}
                      >
                        {!category.imageUrl && <Icon name="categories" size={18} className="text-primary/75" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold">{category.name}</p>
                        <p className="mt-1 truncate text-[10px] text-muted">/{category.slug}{category.description ? ` · ${category.description}` : ""}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-muted">{category.productCount ?? 0}</td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => void toggleVisibility(category)}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${category.showOnStorefront ? "bg-emerald-50 text-emerald-700" : "bg-[#f1f2ed] text-muted"}`}
                    >
                      {category.showOnStorefront ? "Shown" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button type="button" onClick={() => setEditor(category)} className="rounded-lg px-3 py-2 font-semibold text-primary hover:bg-[#edf2e9]">Edit</button>
                    <button type="button" onClick={() => void deleteCategory(category)} className="rounded-lg px-3 py-2 font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {editor && (
        <CategoryEditor
          key={editor === "new" ? "new-category" : editor._id}
          category={editor === "new" ? undefined : editor}
          onClose={() => setEditor(null)}
          onSaved={(saved) => {
            setCategories((current) => {
              const exists = current.some((item) => item._id === saved._id);
              return exists
                ? current.map((item) => item._id === saved._id ? saved : item)
                : [...current, saved].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
            });
            setEditor(null);
          }}
        />
      )}
    </div>
  );
}

function CategoryEditor({
  category,
  onClose,
  onSaved,
}: {
  category?: Category;
  onClose: () => void;
  onSaved: (category: Category) => void;
}) {
  const request = useAdminApi();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [showOnStorefront, setShowOnStorefront] = useState(category?.showOnStorefront ?? true);
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0));
  const [image, setImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && !allowedImageTypes.has(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file && file.size > maxImageSize) {
      setError("Images must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setError("");
    setImage(file);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const order = Number(sortOrder);
    if (!Number.isInteger(order) || order < 0 || order > 10000) {
      setError("Sort order must be a whole number between 0 and 10000.");
      return;
    }
    const fields = { name: name.trim(), slug: slug.trim(), description: description.trim(), showOnStorefront, sortOrder: order };
    let body: BodyInit;
    if (image) {
      const formData = new FormData();
      for (const [key, value] of Object.entries(fields)) formData.set(key, String(value));
      formData.set("image", image);
      body = formData;
    } else {
      body = JSON.stringify(fields);
    }

    setSaving(true);
    setError("");
    try {
      const response = await request<{ data: Category }>(
        category ? `/api/categories/${category._id}` : "/api/categories",
        { method: category ? "PATCH" : "POST", body },
      );
      onSaved(response.data);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this category.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#12261f]/45 p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="category-editor-title" className="admin-panel w-full max-w-xl p-6">
        <h2 id="category-editor-title" className="admin-display text-2xl">{category ? "Edit category" : "Add category"}</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Category images are uploaded to Cloudinary and shown as storefront collection artwork.</p>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold">Name
            <input required maxLength={80} value={name} onChange={(event) => { setName(event.target.value); if (!category) setSlug(slugify(event.target.value)); }} className="admin-field mt-2" placeholder="e.g. Kitchen & Dining" />
          </label>
          <label className="text-xs font-semibold">URL slug
            <input required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={(event) => setSlug(event.target.value)} className="admin-field mt-2" placeholder="kitchen-dining" />
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Description / tagline
            <input maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} className="admin-field mt-2" placeholder="Bowls, boards, and everyday utensils" />
          </label>
          <label className="text-xs font-semibold">Display order
            <input required type="number" min="0" max="10000" step="1" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className="admin-field mt-2" />
          </label>
          <label className="flex items-center gap-3 self-end rounded-xl border border-[#e5e9e1] bg-[#f8faf5] p-3 text-xs font-semibold">
            <input type="checkbox" checked={showOnStorefront} onChange={(event) => setShowOnStorefront(event.target.checked)} className="h-4 w-4 accent-primary" />
            Show on storefront
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Category cover image
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} className="mt-2 block w-full text-xs" />
            <span className="mt-1 block font-normal text-muted">JPEG, PNG, or WebP · up to 5 MB{category?.imageUrl && !image ? " · leave empty to keep the current image" : ""}</span>
          </label>
          {image && <p className="text-xs text-muted sm:col-span-2">{image.name}</p>}
          {error && <p role="alert" className="text-xs text-rose-700 sm:col-span-2">{error}</p>}
          <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="h-10 rounded-full border border-[#dfe4da] bg-white px-5 text-xs font-semibold text-muted">Cancel</button>
            <button disabled={saving} className="h-10 rounded-full bg-primary px-6 text-xs font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : category ? "Save changes" : "Create category"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
