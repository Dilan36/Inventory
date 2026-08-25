import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { NewItemInput } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as NewItemInput | null;
  if (!body?.name || !body?.vendor || !body?.category) {
    return NextResponse.json(
      { error: "name, vendor and category are required" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("items")
    .insert({
      name: body.name,
      vendor: body.vendor,
      category: body.category,
      sku: body.sku ?? null,
      quantity: Number.isFinite(body.quantity) ? Math.max(0, body.quantity) : 0,
      description: body.description ?? null,
      finish: body.finish ?? null,
      order_notes: body.order_notes ?? null,
      image_url: body.image_url ?? null,
      suggested_sell_price: body.suggested_sell_price ?? null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
