import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";

function expectedToken() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (!password) {
    throw new Error("ADMIN_PASSWORD is not set");
  }
  return crypto
    .createHmac("sha256", secret || "fallback-dev-secret")
    .update(`admin:${password}`)
    .digest("hex");
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  if (input.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(input), Buffer.from(expected));
}

export function buildSessionToken() {
  return expectedToken();
}

export async function isAuthed() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const expected = expectedToken();
    if (token.length !== expected.length) return false;
    return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
  } catch {
    return false;
  }
}

export const ADMIN_COOKIE = COOKIE_NAME;
