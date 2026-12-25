import type { SiteConfig } from "./site-config";
import type { Listing, Photo } from "./types";

// Starting photos, used until the manager chooses her own in /admin/vetrina: a piece of the photo's file name.
const HERO = "villacattaneo-01";
const COVERS: Record<string, string> = {
  "casa-balbi-al-mare": "casabalbi-13",
  "villa-cattaneo": "villacattaneo-04",
  "nido-del-golf": "1797885232897",
};

/** Photo of the apartment's card. */
export function coverPhoto(l: Listing, site: SiteConfig): string | null {
  const own = site.homes[l.id]?.cover;
  if (own && l.photos.some((p) => p.url === own)) return own;
  const start = COVERS[l.slug];
  return ((start && l.photos.find((p) => p.url.includes(start))) || l.photos[0])?.url ?? null;
}

/** All photos of an apartment, the card's photo first: guests land on the picture they tapped. */
export function photosCoverFirst(l: Listing, site: SiteConfig): Photo[] {
  const cover = coverPhoto(l, site);
  return [...l.photos].sort((a, b) => Number(b.url === cover) - Number(a.url === cover));
}

/** The big photo at the top of the home page. */
export function heroPhoto(listings: Listing[], site: SiteConfig): string | null {
  const all = listings.flatMap((l) => l.photos).map((p) => p.url);
  if (site.hero && all.includes(site.hero)) return site.hero;
  return all.find((u) => u.includes(HERO)) ?? all[0] ?? null;
}
