import { NextResponse } from "next/server";
import { isEditAuthorized } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { NewItemInput, SellAction } from "@/lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";

async function upsertLookup(table: "vendors" | "categories", name: string) {
  const supabase = getSupabaseAdmin();
  await supabase.from(table).upsert({ name }, { onConflict: "name", ignoreDuplicates: true });
}

/** Removes a vendor/category from its lookup table once no item uses it anymore. */
async function cleanupLookupIfUnused(
  supabase: SupabaseClient,
  column: "vendor" | "category",
  value: string
) {
  const table = column === "vendor" ? "vendors" : "categories";
  const { count } = await supabase
    .from("items")
    .select("id", { count: "exact", head: true })
    .eq(column, value);

  if (!count) {
    await supabase.from(table).delete().eq("name", value);
  }
}

function isSellAction(body: unknown): body is SellAction {
  return (
    typeof body === "object" &&
    body !== null &&
    "action" in body &&
    ((body as { action: unknown }).action === "delta" ||
      (body as { action: unknown }).action === "set")
  );
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isEditAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  if (isSellAction(body)) {
    if (body.action === "delta") {
      const { data: current, error: fetchError } = await supabase
        .from("items")
        .select("quantity")
        .eq("id", id)
        .single();

      if (fetchError || !current) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
      }

      const nextQuantity = Math.max(0, current.quantity + body.amount);
      const { data, error } = await supabase
        .from("items")
        .update({ quantity: nextQuantity })
        .eq("id", id)
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json(data);
    }

    // action === "set"
    const { data, error } = await supabase
      .from("items")
      .update({ quantity: Math.max(0, body.value) })
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  // Otherwise: general field edit
  const edits = body as Partial<NewItemInput>;
  const updates: Record<string, unknown> = {};

  const { data: before } = await supabase
    .from("items")
    .select("vendor, category")
    .eq("id", id)
    .single();

  if (edits.name) updates.name = edits.name;
  if (edits.vendor) {
    updates.vendor = edits.vendor;
    await upsertLookup("vendors", edits.vendor);
  }
  if (edits.category) {
    updates.category = edits.category;
    await upsertLookup("categories", edits.category);
  }
  if (edits.sku) updates.sku = edits.sku;
  if (typeof edits.quantity === "number") updates.quantity = Math.max(0, edits.quantity);
  if (edits.description !== undefined) updates.description = edits.description;
  if (edits.finish !== undefined) updates.finish = edits.finish;
  if (edits.notes !== undefined) updates.notes = edits.notes;
  if (edits.image_url !== undefined) updates.image_url = edits.image_url;
  if (edits.suggested_sell_price !== undefined)
    updates.suggested_sell_price = edits.suggested_sell_price;

  const { data, error } = await supabase
    .from("items")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    const status = error.code === "23505" ? 409 : 500;
    const message = error.code === "23505" ? "SKU already exists" : error.message;
    return NextResponse.json({ error: message }, { status });
  }

  if (before && edits.vendor && edits.vendor !== before.vendor) {
    await cleanupLookupIfUnused(supabase, "vendor", before.vendor);
  }
  if (before && edits.category && edits.category !== before.category) {
    await cleanupLookupIfUnused(supabase, "category", before.category);
  }

  return NextResponse.json(data);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isEditAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const supabase = getSupabaseAdmin();

  const { data: item } = await supabase
    .from("items")
    .select("vendor, category")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (item) {
    await cleanupLookupIfUnused(supabase, "vendor", item.vendor);
    await cleanupLookupIfUnused(supabase, "category", item.category);
  }

  return NextResponse.json({ ok: true });
}
