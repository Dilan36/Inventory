"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import type { Item, NewItemInput } from "@/lib/types";
import { Combobox } from "./Combobox";

export function ItemFormModal({
  mode,
  initial,
  vendors,
  categories,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  initial?: Item;
  vendors: string[];
  categories: string[];
  onClose: () => void;
  onSubmit: (values: NewItemInput) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [vendor, setVendor] = useState(initial?.vendor ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 0));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [finish, setFinish] = useState(initial?.finish ?? "");
  const [orderNotes, setOrderNotes] = useState(initial?.order_notes ?? "");
  const [suggestedSellPrice, setSuggestedSellPrice] = useState(
    initial?.suggested_sell_price != null ? String(initial.suggested_sell_price) : ""
  );
  const [imagePreview, setImagePreview] = useState<string | null>(initial?.image_url ?? null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File | undefined) {
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      let imageUrl = initial?.image_url ?? undefined;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        if (!uploadRes.ok) {
          const data = await uploadRes.json().catch(() => null);
          throw new Error(data?.error ?? "Image upload failed");
        }
        const uploadData = (await uploadRes.json()) as { url: string };
        imageUrl = uploadData.url;
      }

      await onSubmit({
        name,
        vendor,
        category,
        sku: sku || undefined,
        quantity: Number(quantity) || 0,
        description: description || undefined,
        finish: finish || undefined,
        order_notes: orderNotes || undefined,
        image_url: imageUrl,
        suggested_sell_price: suggestedSellPrice ? Number(suggestedSellPrice) : undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/30 p-4">
      <div className="w-full max-w-lg rounded-card bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-medium text-ink">
          {mode === "create" ? "Add item" : "Edit item"}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="flex h-56 cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-divider bg-cream text-sm text-ink/50 hover:border-tan"
          >
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Preview"
                className="h-full w-full rounded-md object-contain"
              />
            ) : (
              <p>Drag & drop an image, or click to choose one</p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-ink/70">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Combobox label="Vendor" value={vendor} onChange={setVendor} options={vendors} />
            <Combobox
              label="Category"
              value={category}
              onChange={setCategory}
              options={categories}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm text-ink/70">SKU (optional)</label>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-ink/70">Quantity</label>
              <input
                type="number"
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm text-ink/70">Suggested sell price (KYD)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={suggestedSellPrice}
              onChange={(e) => setSuggestedSellPrice(e.target.value)}
              className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-ink/70">Finish</label>
            <textarea
              value={finish}
              onChange={(e) => setFinish(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-ink/70">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-ink/70">Order</label>
            <textarea
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
            />
          </div>

          {error && <p className="text-sm text-warn-dark">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-3 py-2 text-sm text-ink/60 hover:bg-cream"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-tan px-4 py-2 text-sm font-medium text-white hover:bg-tan-dark disabled:opacity-60"
            >
              {busy ? "Saving..." : mode === "create" ? "Add item" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
