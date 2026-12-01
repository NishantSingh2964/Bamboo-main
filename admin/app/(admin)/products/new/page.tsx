"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { Item } from "@/lib/admin-types";

const maxImageSize = 5 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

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
  const [price, setPrice] = useState("");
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

  async function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priceInPaise = Math.round(Number(price) * 100);
    if (!Number.isSafeInteger(priceInPaise) || priceInPaise < 0) {
      setError("Enter a valid product price.");
      return;
    }

    const formData = new FormData();
    formData.set("name", name.trim());
    formData.set("slug", slug.trim());
    formData.set("category", category);
    formData.set("description", description.trim());
    formData.set("priceInPaise", String(priceInPaise));
    if (image) {
      formData.set("image", image);
    }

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

  return (
    <div className="w-full">
      <PageHeading
        eyebrow="Catalog · New item"
        title="Add a product"
        description="Add a product to the MongoDB catalog used by the VANA admin API."
      />
      <form onSubmit={createProduct} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
        <div className="space-y-5">
          <section className="admin-panel p-5 sm:p-7">
            <div className="mb-5 border-b border-[#edf0e9] pb-4">
              <p className="text-sm font-semibold">Product details</p>
              <p className="mt-1 text-xs text-muted">Name, unique slug, category, price, and description.</p>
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
                Price (₹)
                <input required type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} className="admin-field mt-2" placeholder="0.00" />
              </label>
              <label className="text-xs font-semibold">
                Category
                <select required value={category} onChange={(event) => setCategory(event.target.value)} className="admin-field mt-2">
                  <option value="">Select a category</option>
                  <option>Kitchen &amp; Dining</option>
                  <option>Storage &amp; Living</option>
                  <option>Bath &amp; Care</option>
                  <option>Gifting</option>
                  <option>Home &amp; Living</option>
                </select>
              </label>
              <label className="text-xs font-semibold sm:col-span-2">
                Product description
                <textarea required rows={6} value={description} onChange={(event) => setDescription(event.target.value)} className="admin-field mt-2 resize-y" placeholder="Materials, dimensions, care, and the story behind this piece..." />
              </label>
            </div>
          </section>

          <section className="admin-panel p-5 sm:p-7">
            <div className="mb-5">
              <p className="text-sm font-semibold">Product imagery</p>
              <p className="mt-1 text-xs text-muted">One JPEG, PNG, or WebP image, up to 5 MB.</p>
            </div>
            <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#cbd5c9] bg-[#f8faf5] p-6 text-center transition hover:border-primary/50 hover:bg-[#f2f6ef]">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-primary shadow-sm">＋</span>
              <span className="mt-3 text-xs font-semibold">{image ? "Choose a different image" : "Choose a product image"}</span>
              <span className="mt-1 text-[10px] text-muted">JPEG, PNG, or WebP · up to 5 MB</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} className="sr-only" />
            </label>
            {image && <p className="mt-2 text-xs text-muted">{image.name}</p>}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="admin-panel p-5">
            <p className="text-sm font-semibold">Publishing</p>
            <p className="mt-1 text-xs leading-5 text-muted">Submitting adds the item to the MongoDB catalog.</p>
            <p className="mt-4 border-t border-[#edf0e9] pt-4 text-[11px] leading-5 text-muted">
              Price is converted to paise before it is sent to the API. If an image is selected, it is uploaded to Cloudinary with the item.
            </p>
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
