/** Hosts whose photos the server may resize (the same list as in next.config.ts). Photos pasted from elsewhere are shown as they are. */
export function canResize(url: string): boolean {
  try {
    const h = new URL(url).hostname;
    return h.endsWith(".supabase.co") || h === "domusrent.ru";
  } catch {
    return false;
  }
}
