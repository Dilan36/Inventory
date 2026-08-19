"use client";

import { useState } from "react";
import Image from "next/image";
import type { Item, SellAction } from "@/lib/types";
import { QuantityStepper } from "./QuantityStepper";

function formatPrice(value: number) {
  return `KYD ${value.toFixed(2)}`;
}

export function ItemCard({
  item,
  editMode,
  onSell,
  onEdit,
  onDelete,
  onView,
}: {
  item: Item;
  editMode: boolean;
  onSell: (id: string, action: SellAction) => Promise<void>;
  onEdit: (item: Item) => void;
  onDelete: (id: string) => Promise<void>;
  onView: (item: Item) => void;
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleConfirmDelete() {
    setDeleting(true);
    await onDelete(item.id);
  }

  return (
    <div
      onClick={!editMode ? () => onView(item) : undefined}
      className={`flex flex-col overflow-hidden rounded-card border border-divider bg-white ${
        !editMode ? "cursor-pointer transition-shadow hover:shadow-md" : ""
      }`}
    >
      <div className="relative aspect-square bg-cream">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink/30">
            No image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="inline-block self-start rounded-full bg-divider px-2 py-0.5 text-xs text-ink/70">
          {item.category}
        </span>
        <h3 className="font-medium text-ink">{item.name}</h3>
        <p className="text-sm text-ink/70">{item.vendor}</p>
        {item.finish && (
          <p className="line-clamp-2 break-words text-xs text-ink/50">Finish: {item.finish}</p>
        )}
        {item.suggested_sell_price !== null && (
          <p className="text-xs text-ink/50">{formatPrice(item.suggested_sell_price)}</p>
        )}

        {editMode ? (
          <div className="mt-3 flex flex-col gap-3 border-t border-divider pt-3">
            <QuantityStepper itemId={item.id} quantity={item.quantity} onSell={onSell} />
            <div className="flex items-center justify-between">
              <button
                onClick={() => onEdit(item)}
                className="text-xs font-medium text-tan-dark hover:underline"
              >
                Edit
              </button>
              {confirmingDelete ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-ink/60">Delete?</span>
                  <button
                    onClick={handleConfirmDelete}
                    disabled={deleting}
                    className="font-medium text-warn-dark hover:underline"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setConfirmingDelete(false)}
                    className="text-ink/50 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmingDelete(true)}
                  className="text-xs text-ink/40 hover:text-warn-dark"
                  aria-label="Delete item"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-1 text-sm">
            <span className={item.quantity > 0 ? "text-tan-dark" : "text-warn-dark"}>
              {item.quantity} in stock
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
