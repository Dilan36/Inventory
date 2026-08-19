import { NextResponse } from "next/server";
import { isEditAuthorized } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { NewItemInput, SellAction } from "@/lib/types";

async function upsertLookup(table: "vendors" | "categories", name: string) {
  const supabase = getSupabaseAdmin();
  await supabase.from(table).upsert({ name }, { onConflict: "name", ignoreDuplicates: true });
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
  const { error } = await supabase.from("items").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
