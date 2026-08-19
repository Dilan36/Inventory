"use client";

import { useState, type FocusEvent, type KeyboardEvent } from "react";
import type { SellAction } from "@/lib/types";

export function QuantityStepper({
  itemId,
  quantity,
  onSell,
}: {
  itemId: string;
  quantity: number;
  onSell: (id: string, action: SellAction) => Promise<void>;
}) {
  const [value, setValue] = useState(String(quantity));
  const [syncedQuantity, setSyncedQuantity] = useState(quantity);
  const [busy, setBusy] = useState(false);

  if (quantity !== syncedQuantity) {
    setSyncedQuantity(quantity);
    setValue(String(quantity));
  }

  async function bump(amount: number) {
    setBusy(true);
    await onSell(itemId, { action: "delta", amount });
    setBusy(false);
  }

  async function commitValue() {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setValue(String(quantity));
      return;
    }
    if (parsed === quantity) return;
    setBusy(true);
    await onSell(itemId, { action: "set", value: parsed });
    setBusy(false);
  }

  function handleBlur(_e: FocusEvent<HTMLInputElement>) {
    commitValue();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") e.currentTarget.blur();
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={busy || quantity <= 0}
        onClick={() => bump(-1)}
        className="flex h-7 w-7 items-center justify-center rounded-full border border-divider text-ink/70 hover:border-tan hover:text-tan-dark disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="w-14 rounded-md border border-divider px-1 py-1 text-center text-sm outline-none focus:border-tan"
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => bump(1)}
        className="flex h-7 w-7 items-center justify-center rounded-full border border-divider text-ink/70 hover:border-tan hover:text-tan-dark disabled:opacity-40"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
