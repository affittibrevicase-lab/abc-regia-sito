/**
 * After a restart the resized photos have to be made again. Do it right away, one by one, so that guests don't wait for them:
 * open every page of the site in the sitemap once and ask for the phone and laptop sizes of its photos.
 */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production" || process.env.NETLIFY) return;
  setTimeout(() => void warmPhotos().catch((e) => console.error("photo warm-up", e)), 5000);
}

async function warmPhotos() {
  const base = `http://127.0.0.1:${process.env.PORT || 3000}`;
  const text = (url: string) => fetch(url, { signal: AbortSignal.timeout(60_000) }).then((r) => (r.ok ? r.text() : ""));
  const slugs = new Set((await text(`${base}/sitemap.xml`)).match(/\/it\/(?:appartamenti|blog)\/[a-z0-9-]+/g) ?? []);
  const photos = new Set<string>();
  for (const path of ["/it", "/it/appartamenti", "/it/blog", ...slugs]) {
    const html = (await text(base + path)).replaceAll("&amp;", "&").replaceAll("\\u0026", "&");
    for (const [, url] of html.matchAll(/\/_next\/image\?url=([^&"\s]+)/g)) photos.add(url);
    // Photos further along a gallery are only listed in the page's data.
    for (const [url] of html.matchAll(/https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/[^"\\\s&]+\.(?:jpe?g|png|webp)/gi)) photos.add(encodeURIComponent(url));
  }
  for (const w of [828, 1200, 640, 420]) {
    for (const url of photos) {
      const res = await fetch(`${base}/_next/image?url=${url}&w=${w}&q=70`, { headers: { accept: "image/webp" }, signal: AbortSignal.timeout(60_000) }).catch(() => null);
      await res?.arrayBuffer().catch(() => null);
    }
  }
  console.log(`photo warm-up: ${photos.size} photos ready`);
}
