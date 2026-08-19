import "server-only";

/**
 * Uploads directly via Cloudinary's plain HTTP API using fetch, instead of
 * the `cloudinary` SDK's stream-based uploader (which relies on Node's raw
 * `https.request` streaming and is not reliably compatible with Cloudflare
 * Workers' Node.js compat layer). fetch + Web Crypto work identically in
 * Node and Workers.
 */

async function sha1Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function uploadImage(bytes: ArrayBuffer, filename: string): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not set");
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "furniture-inventory";
  const signature = await sha1Hex(`folder=${folder}&timestamp=${timestamp}${apiSecret}`);

  const formData = new FormData();
  formData.append("file", new Blob([bytes]), filename);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp);
  formData.append("folder", folder);
  formData.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorBody = await res.text().catch(() => "");
    throw new Error(`Cloudinary upload failed (${res.status}): ${errorBody}`);
  }

  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}
