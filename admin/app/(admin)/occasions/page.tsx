"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Icon } from "@/components/admin-shell";
import { PageHeading } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { Occasion } from "@/lib/admin-types";

const maxImageSize = 5 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function OccasionsPage() {
  const request = useAdminApi();
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<Occasion | "new" | null>(null);

  const loadOccasions = useCallback(async () => {
    try {
      const result = await request<{ data: Occasion[] }>("/api/occasions/manage");
      setOccasions(result.data);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load occasions.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    // Load managed occasions after the admin API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOccasions();
  }, [loadOccasions]);

  async function toggleVisibility(occasion: Occasion) {
    setError("");
    try {
      const result = await request<{ data: Occasion }>(`/api/occasions/${occasion._id}`, {
        method: "PATCH",
        body: JSON.stringify({ showOnStorefront: !occasion.showOnStorefront }),
      });
      setOccasions((current) => current.map((item) => item._id === occasion._id ? result.data : item));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update occasion visibility.");
    }
  }

  async function deleteOccasion(occasion: Occasion) {
    if (!window.confirm(`Delete "${occasion.name}" and remove it from assigned products?`)) return;
    setError("");
    try {
      await request<void>(`/api/occasions/${occasion._id}`, { method: "DELETE" });
      setOccasions((current) => current.filter((item) => item._id !== occasion._id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this occasion.");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow={`Merchandising · ${occasions.length} occasions`}
        title="Shop by occasion"
        description="Create seasonal and gifting destinations, then assign products to one or more occasions."
      />
      <div className="-mt-3 mb-5 flex justify-end">
        <button type="button" onClick={() => setEditor("new")} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-white shadow-sm hover:bg-primary-deep">
          <Icon name="add" size={16} />Add occasion
        </button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <section className="admin-panel overflow-hidden">
        <div className="border-b border-[#edf0e9] px-5 py-4">
          <p className="text-sm font-semibold">Occasion collections</p>
          <p className="mt-1 text-xs text-muted">Visible occasions with products appear in Shop by Occasion navigation and storefront cards.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr>
                <th className="px-5 py-4">Occasion</th>
                <th className="px-4 py-4">Products</th>
                <th className="px-4 py-4">Storefront</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">Loading occasions…</td></tr>
              ) : occasions.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">No occasions yet. Add one to create a gifting or seasonal collection.</td></tr>
              ) : occasions.map((occasion) => (
                <tr key={occasion._id} className="text-xs">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        role={occasion.imageUrl ? "img" : undefined}
                        aria-label={occasion.imageUrl ? `${occasion.name} occasion image` : undefined}
                        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e9efe6] bg-cover bg-center"
                        style={occasion.imageUrl ? { backgroundImage: `url("${occasion.imageUrl}")` } : undefined}
                      >
                        {!occasion.imageUrl && <Icon name="categories" size={18} className="text-primary/75" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold">{occasion.name}</p>
                        <p className="mt-1 truncate text-[10px] text-muted">/{occasion.slug}{occasion.description ? ` · ${occasion.description}` : ""}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-muted">{occasion.productCount ?? 0}</td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => void toggleVisibility(occasion)}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${occasion.showOnStorefront ? "bg-emerald-50 text-emerald-700" : "bg-[#f1f2ed] text-muted"}`}
                    >
                      {occasion.showOnStorefront ? "Shown" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button type="button" onClick={() => setEditor(occasion)} className="rounded-lg px-3 py-2 font-semibold text-primary hover:bg-[#edf2e9]">Edit</button>
                    <button type="button" onClick={() => void deleteOccasion(occasion)} className="rounded-lg px-3 py-2 font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {editor && (
        <OccasionEditor
          key={editor === "new" ? "new-occasion" : editor._id}
          occasion={editor === "new" ? undefined : editor}
          onClose={() => setEditor(null)}
          onSaved={(saved) => {
            setOccasions((current) => [
              ...current.filter((item) => item._id !== saved._id),
              saved,
            ].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)));
            setEditor(null);
          }}
        />
      )}
    </div>
  );
}

function OccasionEditor({
  occasion,
  onClose,
  onSaved,
}: {
  occasion?: Occasion;
  onClose: () => void;
  onSaved: (occasion: Occasion) => void;
}) {
  const request = useAdminApi();
  const [name, setName] = useState(occasion?.name ?? "");
  const [slug, setSlug] = useState(occasion?.slug ?? "");
  const [description, setDescription] = useState(occasion?.description ?? "");
  const [showOnStorefront, setShowOnStorefront] = useState(occasion?.showOnStorefront ?? true);
  const [sortOrder, setSortOrder] = useState(String(occasion?.sortOrder ?? 0));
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
      const response = await request<{ data: Occasion }>(
        occasion ? `/api/occasions/${occasion._id}` : "/api/occasions",
        { method: occasion ? "PATCH" : "POST", body },
      );
      onSaved(response.data);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this occasion.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#12261f]/45 p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="occasion-editor-title" className="admin-panel w-full max-w-xl p-6">
        <h2 id="occasion-editor-title" className="admin-display text-2xl">{occasion ? "Edit occasion" : "Add occasion"}</h2>
        <p className="mt-1 text-xs text-muted">Occasion cover images are uploaded to Cloudinary and shown on the storefront.</p>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold">Name
            <input required maxLength={80} value={name} onChange={(event) => { setName(event.target.value); if (!occasion) setSlug(slugify(event.target.value)); }} className="admin-field mt-2" placeholder="e.g. Diwali" />
          </label>
          <label className="text-xs font-semibold">URL slug
            <input required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={(event) => setSlug(event.target.value)} className="admin-field mt-2" placeholder="diwali" />
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Description / tagline
            <input maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} className="admin-field mt-2" placeholder="Thoughtful gifts for the Festival of Lights" />
          </label>
          <label className="text-xs font-semibold">Display order
            <input required type="number" min="0" max="10000" step="1" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className="admin-field mt-2" />
          </label>
          <label className="flex items-center gap-3 self-end rounded-xl border border-[#e5e9e1] bg-[#f8faf5] p-3 text-xs font-semibold">
            <input type="checkbox" checked={showOnStorefront} onChange={(event) => setShowOnStorefront(event.target.checked)} className="h-4 w-4 accent-primary" />
            Show on storefront
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Occasion cover image
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} className="mt-2 block w-full text-xs" />
            <span className="mt-1 block font-normal text-muted">JPEG, PNG, or WebP · up to 5 MB{occasion?.imageUrl && !image ? " · leave empty to keep the current image" : ""}</span>
          </label>
          {image && <p className="text-xs text-muted sm:col-span-2">{image.name}</p>}
          {error && <p role="alert" className="text-xs text-rose-700 sm:col-span-2">{error}</p>}
          <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="h-10 rounded-full border border-[#dfe4da] bg-white px-5 text-xs font-semibold text-muted">Cancel</button>
            <button disabled={saving} className="h-10 rounded-full bg-primary px-6 text-xs font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : occasion ? "Save changes" : "Create occasion"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
