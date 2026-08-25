"use client";

import Image from "next/image";
import type { Item } from "@/lib/types";

function formatPrice(value: number) {
  return `KYD ${value.toFixed(2)}`;
}

export function ItemDetailModal({
  item,
  onClose,
  onRequestEdit,
}: {
  item: Item;
  onClose: () => void;
  onRequestEdit: (item: Item) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/30 p-4">
      <div className="w-full max-w-lg rounded-card bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-medium text-ink">{item.name}</h2>
          <button onClick={onClose} className="text-sm text-ink/50 hover:text-ink">
            Close
          </button>
        </div>

        <div className="relative mb-4 flex h-56 items-center justify-center overflow-hidden rounded-md bg-cream">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              sizes="512px"
              className="object-contain"
            />
          ) : (
            <span className="text-sm text-ink/30">No image</span>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-ink/50">Vendor</dt>
            <dd className="text-ink">{item.vendor}</dd>
          </div>
          <div>
            <dt className="text-ink/50">Category</dt>
            <dd className="text-ink">{item.category}</dd>
          </div>
          {item.sku && (
            <div>
              <dt className="text-ink/50">SKU</dt>
              <dd className="text-ink">{item.sku}</dd>
            </div>
          )}
          <div>
            <dt className="text-ink/50">In stock</dt>
            <dd className={item.quantity > 0 ? "text-tan-dark" : "text-warn-dark"}>
              {item.quantity}
            </dd>
          </div>
          {item.finish && (
            <div className="col-span-2">
              <dt className="text-ink/50">Finish</dt>
              <dd className="whitespace-pre-wrap break-words text-ink">{item.finish}</dd>
            </div>
          )}
          {item.suggested_sell_price !== null && (
            <div>
              <dt className="text-ink/50">Suggested price</dt>
              <dd className="text-ink">{formatPrice(item.suggested_sell_price)}</dd>
            </div>
          )}
          {item.description && (
            <div className="col-span-2">
              <dt className="text-ink/50">Description</dt>
              <dd className="whitespace-pre-wrap break-words text-ink">{item.description}</dd>
            </div>
          )}
          {item.order_notes && (
            <div className="col-span-2">
              <dt className="text-ink/50">Order</dt>
              <dd className="whitespace-pre-wrap break-words text-ink">{item.order_notes}</dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex justify-end gap-2 border-t border-divider pt-4">
          <button onClick={onClose} className="rounded-md px-3 py-2 text-sm text-ink/60 hover:bg-cream">
            Close
          </button>
          <button
            onClick={() => onRequestEdit(item)}
            className="rounded-md bg-tan px-4 py-2 text-sm font-medium text-white hover:bg-tan-dark"
          >
            Edit item
          </button>
        </div>
      </div>
    </div>
  );
}
