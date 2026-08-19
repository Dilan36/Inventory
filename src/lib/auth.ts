import { cookies } from "next/headers";

export const COOKIE_NAME = "edit_auth";
const MAX_AGE_MS = 4 * 60 * 60 * 1000; // 4 hours
export const MAX_AGE_SECONDS = MAX_AGE_MS / 1000;

function getEditPassword(): string {
  const password = process.env.EDIT_PASSWORD;
  if (!password) {
    throw new Error("EDIT_PASSWORD environment variable is not set");
  }
  return password;
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return bufferToBase64Url(signature);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export async function checkPassword(candidate: string): Promise<boolean> {
  return timingSafeEqual(candidate, getEditPassword());
}

export async function createAuthToken(): Promise<string> {
  const timestamp = Date.now().toString();
  const signature = await sign(timestamp, getEditPassword());
  return `${timestamp}.${signature}`;
}

export async function verifyAuthToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const [timestamp, signature] = token.split(".");
  if (!timestamp || !signature) return false;

  const age = Date.now() - Number(timestamp);
  if (!Number.isFinite(age) || age < 0 || age > MAX_AGE_MS) return false;

  const expected = await sign(timestamp, getEditPassword());
  return timingSafeEqual(expected, signature);
}

/** Use inside Route Handlers to check the edit-mode cookie set by /api/auth/login. */
export async function isEditAuthorized(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifyAuthToken(token);
}
