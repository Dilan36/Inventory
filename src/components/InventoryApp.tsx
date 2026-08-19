"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import type { Item, NewItemInput, SellAction } from "@/lib/types";
import { EditModeButton } from "./EditModeButton";
import { PasswordModal } from "./PasswordModal";
import { FilterBar } from "./FilterBar";
import { ItemGrid } from "./ItemGrid";
import { AddItemButton } from "./AddItemButton";
import { ItemFormModal } from "./ItemFormModal";
import { ItemDetailModal } from "./ItemDetailModal";

export function InventoryApp() {
  const [items, setItems] = useState<Item[]>([]);
  const [vendors, setVendors] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [passwordPrompt, setPasswordPrompt] = useState<{ message?: string } | null>(null);
  const [pendingEditTarget, setPendingEditTarget] = useState<Item | null>(null);

  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [viewingItem, setViewingItem] = useState<Item | null>(null);

  async function refreshLookups() {
    const supabase = getSupabaseBrowser();
    const [vendorsRes, categoriesRes] = await Promise.all([
      supabase.from("vendors").select("name").order("name"),
      supabase.from("categories").select("name").order("name"),
    ]);
    setVendors((vendorsRes.data ?? []).map((v: { name: string }) => v.name));
    setCategories((categoriesRes.data ?? []).map((c: { name: string }) => c.name));
  }

  useEffect(() => {
    async function loadInitial() {
      setLoading(true);
      const supabase = getSupabaseBrowser();
      const [itemsRes, vendorsRes, categoriesRes] = await Promise.all([
        supabase.from("items").select("*").order("created_at", { ascending: false }),
        supabase.from("vendors").select("name").order("name"),
        supabase.from("categories").select("name").order("name"),
      ]);
      setItems((itemsRes.data as Item[]) ?? []);
      setVendors((vendorsRes.data ?? []).map((v: { name: string }) => v.name));
      setCategories((categoriesRes.data ?? []).map((c: { name: string }) => c.name));
      setLoading(false);
    }
    loadInitial();
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    const channel = supabase
      .channel("items-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "items" },
        (payload) => {
          setItems((prev) => {
            if (payload.eventType === "INSERT") {
              const newItem = payload.new as Item;
              if (prev.some((i) => i.id === newItem.id)) return prev;
              return [newItem, ...prev];
            }
            if (payload.eventType === "UPDATE") {
              const updated = payload.new as Item;
              return prev.map((i) => (i.id === updated.id ? updated : i));
            }
            if (payload.eventType === "DELETE") {
              const deletedId = (payload.old as Item).id;
              return prev.filter((i) => i.id !== deletedId);
            }
            return prev;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (selectedVendors.length > 0 && !selectedVendors.includes(item.vendor)) return false;
        if (selectedCategories.length > 0 && !selectedCategories.includes(item.category))
          return false;
        if (
          query &&
          !item.name.toLowerCase().includes(query) &&
          !item.sku.toLowerCase().includes(query) &&
          !(item.description ?? "").toLowerCase().includes(query)
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        const category = a.category.localeCompare(b.category);
        if (category !== 0) return category;
        return a.vendor.localeCompare(b.vendor);
      });
  }, [items, selectedVendors, selectedCategories, search]);

  function rememberLookupValue(kind: "vendor" | "category", value: string) {
    if (kind === "vendor" && !vendors.includes(value)) setVendors((v) => [...v, value].sort());
    if (kind === "category" && !categories.includes(value))
      setCategories((c) => [...c, value].sort());
  }

  async function handleUnauthorized() {
    setEditMode(false);
    setPasswordPrompt({ message: "Your edit session expired. Please log in again." });
  }

  async function handleSell(id: string, action: SellAction) {
    const res = await fetch(`/api/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(action),
    });
    if (res.status === 401) await handleUnauthorized();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
    if (res.status === 401) {
      await handleUnauthorized();
      return;
    }
    await refreshLookups();
  }

  async function handleCreateItem(values: NewItemInput) {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.status === 401) {
      await handleUnauthorized();
      throw new Error("Session expired");
    }
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error ?? "Could not create item");
    }
    rememberLookupValue("vendor", values.vendor);
    rememberLookupValue("category", values.category);
  }

  async function handleEditItem(values: NewItemInput) {
    if (!editingItem) return;
    const res = await fetch(`/api/items/${editingItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.status === 401) {
      await handleUnauthorized();
      throw new Error("Session expired");
    }
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error ?? "Could not save item");
    }
    rememberLookupValue("vendor", values.vendor);
    rememberLookupValue("category", values.category);
    await refreshLookups();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setEditMode(false);
  }

  function handleRequestEdit(item: Item) {
    setViewingItem(null);
    if (editMode) {
      setEditingItem(item);
    } else {
      setPendingEditTarget(item);
      setPasswordPrompt({});
    }
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        editMode ? "bg-cream-dark" : "bg-cream"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-center gap-4">
          <Image src="/logo.png" alt="Company logo" width={40} height={40} className="rounded" />
          <div>
            <h1 className="text-2xl font-semibold text-ink">Stock</h1>
            <p className="text-sm text-ink/60">
              {items.length} item{items.length === 1 ? "" : "s"} in catalog
            </p>
          </div>
        </header>

        <EditModeButton
          editMode={editMode}
          onEnable={() => setPasswordPrompt({})}
          onDisable={handleLogout}
        />

        <div className="mb-8">
          <FilterBar
            vendors={vendors}
            categories={categories}
            selectedVendors={selectedVendors}
            selectedCategories={selectedCategories}
            onVendorsChange={setSelectedVendors}
            onCategoriesChange={setSelectedCategories}
            search={search}
            onSearchChange={setSearch}
          />
        </div>

        {loading ? (
          <p className="py-16 text-center text-ink/50">Loading catalog...</p>
        ) : (
          <ItemGrid
            items={filteredItems}
            editMode={editMode}
            onSell={handleSell}
            onEdit={setEditingItem}
            onDelete={handleDelete}
            onView={setViewingItem}
          />
        )}

        {editMode && <AddItemButton onClick={() => setShowAddModal(true)} />}

        {passwordPrompt && (
          <PasswordModal
            message={passwordPrompt.message}
            onSuccess={() => {
              setEditMode(true);
              setPasswordPrompt(null);
              if (pendingEditTarget) {
                setEditingItem(pendingEditTarget);
                setPendingEditTarget(null);
              }
            }}
            onClose={() => {
              setPasswordPrompt(null);
              setPendingEditTarget(null);
            }}
          />
        )}

        {showAddModal && (
          <ItemFormModal
            mode="create"
            vendors={vendors}
            categories={categories}
            onClose={() => setShowAddModal(false)}
            onSubmit={handleCreateItem}
          />
        )}

        {editingItem && (
          <ItemFormModal
            mode="edit"
            initial={editingItem}
            vendors={vendors}
            categories={categories}
            onClose={() => setEditingItem(null)}
            onSubmit={handleEditItem}
          />
        )}

        {viewingItem && (
          <ItemDetailModal
            item={viewingItem}
            editMode={editMode}
            onClose={() => setViewingItem(null)}
            onRequestEdit={handleRequestEdit}
          />
        )}
      </div>
    </div>
  );
}
