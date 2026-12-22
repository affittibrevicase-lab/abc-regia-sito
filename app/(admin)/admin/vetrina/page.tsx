import Link from "next/link";
import { WindowsEditor } from "@/components/admin/WindowsEditor";
import { adminListings, adminSettings } from "@/lib/admin-data";
import { windowView } from "@/lib/window-views";
import { saveWindows } from "../actions";

export default async function Windows() {
  const [all, settings] = await Promise.all([adminListings(), adminSettings()]);
  const listings = all.filter((l) => l.published);
  const drafts = all.length - listings.length;
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Vetrina: le finestre della pagina iniziale</h1>
        <p className="mt-1 text-sm text-muted">
          Per ogni casa scegli la foto dietro le persiane, la scritta sotto la finestra, la distanza dal mare e gli ospiti. Con le frecce cambi l&apos;ordine.
          {drafts > 0 && <> Le case in bozza ({drafts}) non compaiono: pubblicale in <Link href="/admin/case" className="text-brand">Case e prezzi</Link>.</>}
        </p>
      </div>
      <WindowsEditor
        action={saveWindows}
        homes={listings.map((l) => {
          const v = windowView(l, settings.site);
          return { id: l.id, name: l.name, photos: l.photos.map((p) => p.url), photo: v.url, label: v.label, x: v.x, sea: l.sea_distance_m, guests: l.max_guests };
        })}
      />
    </div>
  );
}
