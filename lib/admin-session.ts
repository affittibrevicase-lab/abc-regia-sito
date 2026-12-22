import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Simple admin login: user "admin" + password. The password is set with env ADMIN_PASSWORD; without it the
// default below is used (only its SHA-256 is stored here, the password itself was given to Irina, 2026-12-22).
export const ADMIN_USER = process.env.ADMIN_USER || "admin";
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
const DEFAULT_PASSWORD_SHA256 = "172875d58da3834a900be883c99fc8f4e8f306d8dc2d17f0e12fdc7f0173352a";
const PASSWORD_SHA256 = process.env.ADMIN_PASSWORD ? sha256(process.env.ADMIN_PASSWORD) : DEFAULT_PASSWORD_SHA256;
export const COOKIE = "abc_sito_admin";

const secret = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.ADMIN_SECRET || "dev-only-secret";
const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

export function checkCredentials(user: unknown, password: unknown): boolean {
  const a = Buffer.from(`${String(user ?? "").trim().toLowerCase()}:${sha256(String(password ?? ""))}`);
  const b = Buffer.from(`${ADMIN_USER.toLowerCase()}:${PASSWORD_SHA256}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Cookie value: "<expiry>.<hmac>" (also invalidated when the password changes). */
export function makeToken(days = 30): string {
  const exp = String(Date.now() + days * 86400000);
  return `${exp}.${sign(`${exp}:${PASSWORD_SHA256}`)}`;
}

export function isValidToken(token: string | undefined): boolean {
  if (!token) return false;
  const [exp, mac] = token.split(".");
  if (!exp || !mac || Number(exp) < Date.now()) return false;
  const expected = Buffer.from(sign(`${exp}:${PASSWORD_SHA256}`));
  const got = Buffer.from(mac);
  return expected.length === got.length && timingSafeEqual(expected, got);
}

