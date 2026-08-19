import { NextResponse } from "next/server";
import { uploadImage } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();

  try {
    const secureUrl = await uploadImage(bytes, file.name);
    return NextResponse.json({ url: secureUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Image upload failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
