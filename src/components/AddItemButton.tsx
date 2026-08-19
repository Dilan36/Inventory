"use client";

export function AddItemButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 rounded-full bg-tan px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-tan-dark"
    >
      + Add Item
    </button>
  );
}
