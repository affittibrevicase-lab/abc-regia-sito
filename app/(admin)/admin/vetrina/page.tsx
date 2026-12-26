import Link from "next/link";
import { ShowcaseEditor } from "@/components/admin/ShowcaseEditor";
import { adminListings, adminSettings } from "@/lib/admin-data";
import { coverPhoto, heroPhoto } from "@/lib/covers";
import { saveShowcase } from "../actions";

export default async function Showcase() {
  const [all, { site }] = await Promise.all([adminListings(), adminSettings()]);
  const listings = all.filter((l) => l.published);
  const drafts = all.length - listings.length;
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Vetrina: la pagina iniziale</h1>
        <p className="mt-1 text-sm text-muted">
          Scegli il video o una foto in alto e, per ogni casa, la foto della scheda, la distanza dal mare e gli ospiti. Con le frecce cambi l&apos;ordine.
          {drafts > 0 && <> Le case in bozza ({drafts}) non compaiono: pubblicale in <Link href="/admin/case" className="text-brand">Case e prezzi</Link>.</>}
        </p>
      </div>
      <ShowcaseEditor
        action={saveShowcase}
        hero={heroPhoto(listings, site)}
        homes={listings.map((l) => ({ id: l.id, name: l.name, photos: l.photos.map((p) => p.url), cover: coverPhoto(l, site), sea: l.sea_distance_m, guests: l.max_guests }))}
      />
    </div>
  );
}
