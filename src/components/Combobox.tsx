"use client";

import { useMemo, useState } from "react";

export function Combobox({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!value) return options;
    return options.filter((o) => o.toLowerCase().includes(value.toLowerCase()));
  }, [value, options]);

  return (
    <div className="relative">
      <label className="mb-1 block text-sm text-ink/70">{label}</label>
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="w-full rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
        placeholder={`Type or pick a ${label.toLowerCase()}`}
        required
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-40 w-full overflow-auto rounded-md border border-divider bg-white shadow-md">
          {filtered.map((option) => (
            <li key={option}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className="block w-full px-3 py-1.5 text-left text-sm hover:bg-cream"
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
