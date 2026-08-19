"use client";

import { useState } from "react";

function MultiSelect({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  const [open, setOpen] = useState(false);

  function toggle(option: string) {
    if (selected.includes(option)) {
      onChange(selected.filter((s) => s !== option));
    } else {
      onChange([...selected, option]);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="rounded-full border border-divider bg-white px-4 py-2 text-sm text-ink/80 hover:bg-cream"
      >
        {label}
        {selected.length > 0 ? ` (${selected.length})` : ""}
      </button>
      {open && (
        <div className="absolute z-20 mt-2 max-h-56 w-48 overflow-auto rounded-md border border-divider bg-white p-2 shadow-md">
          {options.length === 0 && <p className="px-2 py-1 text-xs text-ink/40">None yet</p>}
          {options.map((option) => (
            <label
              key={option}
              className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-cream"
            >
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onMouseDown={(e) => e.preventDefault()}
                onChange={() => toggle(option)}
              />
              {option}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function FilterBar({
  vendors,
  categories,
  selectedVendors,
  selectedCategories,
  onVendorsChange,
  onCategoriesChange,
  search,
  onSearchChange,
}: {
  vendors: string[];
  categories: string[];
  selectedVendors: string[];
  selectedCategories: string[];
  onVendorsChange: (values: string[]) => void;
  onCategoriesChange: (values: string[]) => void;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <MultiSelect
        label="Vendor"
        options={vendors}
        selected={selectedVendors}
        onChange={onVendorsChange}
      />
      <MultiSelect
        label="Category"
        options={categories}
        selected={selectedCategories}
        onChange={onCategoriesChange}
      />
      <input
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search SKU or description..."
        className="min-w-[220px] flex-1 rounded-full border border-divider bg-white px-4 py-2 text-sm outline-none placeholder:text-ink/40 focus:border-tan"
      />
    </div>
  );
}
