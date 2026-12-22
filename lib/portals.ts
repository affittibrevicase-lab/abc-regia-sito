// Portals (OTAs) connected by iCal. To add a new portal: add a line here, nothing else.
// The admin pastes one iCal link per line; the portal is recognised from the link's host.

export type Portal = { key: string; label: string; hosts: string[] };

export const PORTALS: Portal[] = [
  { key: "booking", label: "Booking.com", hosts: ["booking.com"] },
  { key: "airbnb", label: "Airbnb", hosts: ["airbnb."] },
  { key: "vrbo", label: "Vrbo / HomeAway", hosts: ["vrbo.com", "homeaway."] },
  { key: "expedia", label: "Expedia", hosts: ["expedia."] },
  { key: "google", label: "Google Calendar", hosts: ["google.com"] },
  { key: "krossbooking", label: "Krossbooking", hosts: ["krossbooking."] },
];

const OTHER: Portal = { key: "altro", label: "Altro portale", hosts: [] };

export function portalOf(url: string): Portal {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return OTHER;
  }
  return PORTALS.find((p) => p.hosts.some((h) => host.includes(h))) ?? OTHER;
}

export const portalLabel = (key: string) => PORTALS.find((p) => p.key === key)?.label ?? OTHER.label;

/** The column ical_import_url holds one https link per line (kept as text: no database change needed). */
export function parseImportUrls(raw: string | null | undefined): string[] {
  return (raw ?? "")
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => /^https:\/\/\S+$/.test(s));
}

/** Blocks imported from a portal: source 'booking' for Booking.com (history), 'ical' for the others; the portal key is the prefix of external_uid. */
export const blockSource = (key: string) => (key === "booking" ? "booking" : "ical");
export const portalOfBlock = (b: { source: string; external_uid?: string | null }) =>
  b.source === "booking" ? "booking" : b.source === "ical" ? (b.external_uid?.split(":")[0] ?? "altro") : null;
