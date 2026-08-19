import { NextResponse } from "next/server";
import { isEditAuthorized } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { NewItemInput } from "@/lib/types";

async function upsertLookup(table: "vendors" | "categories", name: string) {
  const supabase = getSupabaseAdmin();
  await supabase.from(table).upsert({ name }, { onConflict: "name", ignoreDuplicates: true });
}

export async function POST(request: Request) {
  if (!(await isEditAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as NewItemInput | null;
  if (!body?.name || !body?.vendor || !body?.category || !body?.sku) {
    return NextResponse.json(
      { error: "name, vendor, category and sku are required" },
      { status: 400 }
    );
  }

  await Promise.all([
    upsertLookup("vendors", body.vendor),
    upsertLookup("categories", body.category),
  ]);

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("items")
    .insert({
      name: body.name,
      vendor: body.vendor,
      category: body.category,
      sku: body.sku,
      quantity: Number.isFinite(body.quantity) ? Math.max(0, body.quantity) : 0,
      description: body.description ?? null,
      finish: body.finish ?? null,
      notes: body.notes ?? null,
      image_url: body.image_url ?? null,
      suggested_sell_price: body.suggested_sell_price ?? null,
    })
    .select()
    .single();

  if (error) {
    const status = error.code === "23505" ? 409 : 500;
    const message = error.code === "23505" ? "SKU already exists" : error.message;
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.json(data, { status: 201 });
}
