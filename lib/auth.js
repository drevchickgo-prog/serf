import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "school_admin_session";
function secret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD_HASH || "configure-a-session-secret";
}
function signature(value) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}
export function makeSession() {
  const value = "admin";
  return value + "." + signature(value);
}
export function validSession(token) {
  if (!token || typeof token !== "string") return false;
  const [value, supplied] = token.split(".");
  if (value !== "admin" || !supplied) return false;
  const expected = signature(value);
  if (supplied.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}
export async function isAdmin() {
  const jar = await cookies();
  return validSession(jar.get(COOKIE_NAME)?.value);
}
export const sessionCookieName = COOKIE_NAME;
