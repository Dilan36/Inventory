"use client";

import { useState, type FormEvent } from "react";

export function PasswordModal({
  message,
  onSuccess,
  onClose,
}: {
  message?: string;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) {
      onSuccess();
    } else {
      setError("Incorrect password");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4">
      <div className="w-full max-w-sm rounded-card bg-white p-6 shadow-lg">
        <h2 className="mb-1 text-lg font-medium text-ink">Enter edit password</h2>
        {message && <p className="mb-3 text-sm text-ink/60">{message}</p>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-divider px-3 py-2 text-sm outline-none focus:border-tan"
            placeholder="Password"
          />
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
              Unlock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
