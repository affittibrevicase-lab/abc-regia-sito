import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { serviceClient } from "./supabase/admin";
import { hasSupabase, SUPABASE_SERVICE_KEY } from "./supabase/env";

/**
 * Password for the whole guest site while it is being prepared (/admin/accesso). It is a code to give to other people, so the
 * panel shows it as it is; it lives in a private Storage bucket, because sito_settings can be read by anyone.
 */
/** `owners_open`: the pages for owners (lib/owners.ts) open without the password although the guest site is closed. */
export type SiteLock = { locked: boolean; password: string; owners_open?: boolean };

export const LOCK_COOKIE = "abc_sito_accesso";
const FILE = "site/accesso.json";
const files = () => serviceClient().storage.from("sito-blog");
const OPEN: SiteLock = { locked: false, password: "" };

export async function readLock(): Promise<SiteLock> {
  if (!hasSupabase()) return OPEN; // demo data
  const { data, error } = await files().download(FILE);
  if (!error) return JSON.parse(await data.text()) as SiteLock;
  // Never locked so far. The list tells a missing file from Storage being down.
  const { data: list, error: e2 } = await files().list("site");
  if (!e2 && !list.some((f) => f.name === "accesso.json")) return OPEN;
  throw error;
}

export async function writeLock(lock: SiteLock) {
  const { error } = await files().upload(FILE, JSON.stringify(lock), { contentType: "application/json", cacheControl: "0", upsert: true });
  if (error) throw error;
}

const TTL = 10_000;
let known: { lock: SiteLock; at: number } | null = null;
let reading: Promise<SiteLock> | null = null;

/** For every request: read again after 10 seconds. If Storage doesn't answer, the last known state stays; without one the site is closed. */
export async function currentLock(): Promise<SiteLock> {
  if (known && Date.now() - known.at < TTL) return known.lock;
  reading ??= readLock()
    .catch((e) => {
      console.error("site lock", e);
      return known?.lock ?? { locked: true, password: "" };
    })
    .then((lock) => {
      known = { lock, at: Date.now() };
      return lock;
    })
    .finally(() => (reading = null));
  return reading;
}

const same = (a: string, b: string) => {
  const mac = (v: string) => createHmac("sha256", SUPABASE_SERVICE_KEY || "dev-only-secret").update(v).digest();
  return timingSafeEqual(mac(a), mac(b));
};

export const isSitePassword = (lock: SiteLock, typed: unknown) => !!lock.password && same(String(typed ?? "").trim().toLowerCase(), lock.password.toLowerCase());

/** Cookie value. It stops working when the password changes. */
export const lockToken = (lock: SiteLock) => createHmac("sha256", SUPABASE_SERVICE_KEY || "dev-only-secret").update(`site-lock:${lock.password}`).digest("hex");

export const hasLockToken = (lock: SiteLock, token: string | undefined) => !!lock.password && !!token && same(token, lockToken(lock));

/** The page asking for the password. Self-contained: nothing else of the site opens without it. */
export function lockPage(next: string, wrong: boolean) {
  const safe = next.replace(/[&"<>]/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Sito in preparazione</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px;background:#f3f6fb;color:#0f1f3d;font:16px/1.5 system-ui,sans-serif}form{width:100%;max-width:360px;background:#fff;border-radius:16px;padding:24px;box-shadow:0 8px 30px #0f1f3d1a}h1{margin:0;font-size:22px}p{margin:4px 0 20px;color:#4a5872}label{display:block;font-weight:600;margin-bottom:6px}input{width:100%;height:48px;padding:0 14px;font-size:18px;border:1px solid #9aa7bd;border-radius:10px}button{width:100%;height:48px;margin-top:14px;border:0;border-radius:10px;background:#0b57d0;color:#fff;font-size:17px;font-weight:600;cursor:pointer}.err{margin:10px 0 0;color:#b3261e;font-weight:600}</style></head>
<body><form method="post" action="/api/accesso"><h1>Sito in preparazione</h1><p>Сайт готовится · Coming soon</p><input type="hidden" name="next" value="${safe}">
<label for="p">Password · Пароль</label><input id="p" name="password" type="text" required autofocus autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">
${wrong ? '<p class="err" role="alert">Password errata · Неверный пароль</p>' : ""}<button>Entra · Войти</button></form></body></html>`;
  return new Response(html, { status: 401, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
