"use client";

import type { Item, SellAction } from "@/lib/types";
import { ItemCard } from "./ItemCard";

export function ItemGrid({
  items,
  editMode,
  onSell,
  onEdit,
  onDelete,
  onView,
}: {
  items: Item[];
  editMode: boolean;
  onSell: (id: string, action: SellAction) => Promise<void>;
  onEdit: (item: Item) => void;
  onDelete: (id: string) => Promise<void>;
  onView: (item: Item) => void;
}) {
  if (items.length === 0) {
    return <p className="py-16 text-center text-ink/50">No items match your filters.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          editMode={editMode}
          onSell={onSell}
          onEdit={onEdit}
          onDelete={onDelete}
          onView={onView}
        />
      ))}
    </div>
  );
}
