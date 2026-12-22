import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBusyMany, getListings } from "@/lib/data";
import { isLang, t } from "@/lib/i18n";
import { isRangeFree } from "@/lib/pricing";
import { isValidDay } from "@/lib/dates";
import { ListingCard } from "@/components/site/ListingCard";
import { SearchBar } from "@/components/site/SearchBar";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/appartamenti">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: t(lang).nav_apartments, alternates: alternates(lang, "/appartamenti") };
}

export default async function Apartments({ params, searchParams }: PageProps<"/[lang]/appartamenti">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const checkin = one("checkin");
  const checkout = one("checkout");
  const guests = Number(one("guests") || 0);
  const comune = one("comune");
  const hasDates = isValidDay(checkin) && isValidDay(checkout) && checkout! > checkin!;

  let listings = await getListings();
  if (comune) listings = listings.filter((l) => l.comune === comune);
  if (guests > 0) listings = listings.filter((l) => l.max_guests >= guests);
  const busy = hasDates ? await getBusyMany(listings.map((l) => l.id)) : {};
  const avail = (id: string) => (hasDates ? isRangeFree(busy[id] ?? [], checkin!, checkout!) : undefined);
  listings.sort((a, b) => Number(avail(b.id) ?? 0) - Number(avail(a.id) ?? 0));

  const q = new URLSearchParams();
  if (hasDates) {
    q.set("checkin", checkin!);
    q.set("checkout", checkout!);
  }
  if (guests) q.set("guests", String(guests));
  const qs = q.size ? `?${q}` : "";
  const filterLink = (c?: string) => {
    const p = new URLSearchParams(q);
    if (c) p.set("comune", c);
    return `/${lang}/appartamenti${p.size ? `?${p}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-bold">{d.nav_apartments}</h1>
      <div className="mt-6">
        <SearchBar lang={lang} d={d} initial={{ checkin, checkout, guests: guests ? String(guests) : undefined, comune }} />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {[undefined, "Albisola Superiore", "Savona"].map((c) => (
          <Link key={c ?? "all"} href={filterLink(c)} className={`chip ${comune === c ? "bg-brand text-white" : "hover:bg-line"}`}>
            {c ?? d.filter_all}
          </Link>
        ))}
      </div>
      {listings.length === 0 ? (
        <p className="mt-10 text-muted">{d.no_results}</p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} lang={lang} query={qs} available={avail(l.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
