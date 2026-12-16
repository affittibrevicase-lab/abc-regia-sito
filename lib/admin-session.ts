import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// TEMPORARY simple login for the testing phase (Irina, 2026-12-16): user "admin", password from
// ADMIN_PASSWORD (default "admin1"). Replace with a strong password / Supabase login before public launch.
export const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin1";
export const COOKIE = "abc_sito_admin";

const secret = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.ADMIN_SECRET || "dev-only-secret";
const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

export function checkCredentials(user: unknown, password: unknown): boolean {
  const a = Buffer.from(`${String(user ?? "").trim().toLowerCase()}:${String(password ?? "")}`);
  const b = Buffer.from(`${ADMIN_USER.toLowerCase()}:${ADMIN_PASSWORD}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Cookie value: "<expiry>.<hmac>" (also invalidated when the password changes). */
export function makeToken(days = 30): string {
  const exp = String(Date.now() + days * 86400000);
  return `${exp}.${sign(`${exp}:${ADMIN_PASSWORD}`)}`;
}

export function isValidToken(token: string | undefined): boolean {
  if (!token) return false;
  const [exp, mac] = token.split(".");
  if (!exp || !mac || Number(exp) < Date.now()) return false;
  const expected = Buffer.from(sign(`${exp}:${ADMIN_PASSWORD}`));
  const got = Buffer.from(mac);
  return expected.length === got.length && timingSafeEqual(expected, got);
}

