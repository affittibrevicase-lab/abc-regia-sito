import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBusy, getListing, getListings, getSettings } from "@/lib/data";
import { AMENITY_LABEL, LANGS, isLang, t, tx } from "@/lib/i18n";
import { isValidDay, todayRome } from "@/lib/dates";
import { Gallery } from "@/components/site/Gallery";
import { BookBar } from "@/components/site/BookBar";
import { getClub } from "@/lib/club";
import { clubCopy, copy } from "@/lib/copy";
import { bedroomsLabel, guestsLabel, seaLabel } from "@/lib/facts";
import { eur } from "@/lib/pricing";
import { BookingWidget } from "@/components/site/BookingWidget";
import { ListingCard, minPrice } from "@/components/site/ListingCard";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/site";
import { alternates } from "@/lib/seo";
import { after } from "next/server";
import { syncIfStale } from "@/lib/ical-sync";
import { hasSupabase } from "@/lib/supabase/env";

export async function generateStaticParams() {
  const listings = await getListings();
  return LANGS.flatMap((lang) => listings.map((l) => ({ lang, slug: l.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/appartamenti/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const l = await getListing(slug);
  if (!l) return {};
  return {
    title: tx(l.title, lang) || l.name,
    description: tx(l.summary, lang),
    alternates: alternates(lang, `/appartamenti/${slug}`),
    openGraph: { images: l.photos.slice(0, 1).map((p) => p.url), title: tx(l.title, lang) },
  };
}

export default async function ListingPage({ params, searchParams }: PageProps<"/[lang]/appartamenti/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const listing = await getListing(slug);
  if (!listing) notFound();
  // Keep Booking dates fresh: re-read the calendars in the background if older than 15 min.
  if (hasSupabase()) after(() => syncIfStale(15));
  const d = t(lang);
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const [settings, busy, all] = await Promise.all([getSettings(), getBusy(listing.id), getListings()]);
  const others = all.filter((l) => l.id !== listing.id).slice(0, 3);
  const ci = one("checkin");
  const co = one("checkout");
  const url = `${SITE_URL}/${lang}/appartamenti/${slug}`;
  const c = copy(lang);
  // Links from a guest's postcard carry the friend code and who sent it.
  const friend = one("da")?.trim().slice(0, 40);
  const club = friend ? await getClub() : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VacationRental",
          "@id": url,
          url,
          name: listing.name,
          identifier: listing.cin ?? listing.slug,
          description: tx(listing.description, lang) || tx(listing.summary, lang),
          image: listing.photos.slice(0, 8).map((p) => p.url),
          address: {
            "@type": "PostalAddress",
            streetAddress: listing.address ?? undefined,
            addressLocality: listing.comune,
            addressRegion: "SV",
            addressCountry: "IT",
          },
          ...(listing.lat && listing.lng ? { latitude: listing.lat, longitude: listing.lng } : {}),
          containsPlace: {
            "@type": "Accommodation",
            additionalType: "EntirePlace",
            occupancy: { "@type": "QuantitativeValue", value: listing.max_guests },
            numberOfBedrooms: listing.bedrooms ?? undefined,
            numberOfBathroomsTotal: listing.bathrooms ?? undefined,
            floorSize: listing.sqm ? { "@type": "QuantitativeValue", value: listing.sqm, unitCode: "MTK" } : undefined,
            amenityFeature: listing.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: tx(AMENITY_LABEL[a], "en") || a, value: true })),
          },
          checkinTime: listing.checkin_time,
          checkoutTime: listing.checkout_time,
          priceRange: `€${minPrice(listing) / 100}+ / night`,
          brand: { "@type": "Brand", name: "ABC Regia" },
        }}
      />
      <nav className="mb-3 text-sm text-muted">
        <Link href={`/${lang}/appartamenti`} className="hover:text-brand">{d.nav_apartments}</Link> ·{" "}
        <Link href={`/${lang}/luoghi/${listing.comune === "Savona" ? "savona" : "albisola-superiore"}`} className="hover:text-brand">
          {listing.comune}
        </Link>
      </nav>
      <h1 className="text-2xl font-bold sm:text-3xl">{tx(listing.title, lang) || listing.name}</h1>
      <div className="mt-2 flex flex-wrap gap-1.5 text-sm text-muted">
        {seaLabel(listing, lang) && <span className="chip">{seaLabel(listing, lang)}</span>}
        <span className="chip">{guestsLabel(listing, lang)}</span>
        {listing.bedrooms != null && <span className="chip">{bedroomsLabel(listing, lang)}</span>}
        {listing.sqm != null && <span className="chip">{listing.sqm} m²</span>}
      </div>

      {friend && club && <p className="mt-4 bg-sun p-4 font-semibold break-words">{clubCopy(lang, club).c_welcome.replace("{n}", friend)}</p>}

      <div className="mt-5">
        <Gallery photos={listing.photos} name={listing.name} allLabel={d.show_all_photos} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_440px]">
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold">{d.overview}</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/90">{tx(listing.description, lang) || tx(listing.summary, lang)}</p>
          </section>
          {listing.video_url && (
            <section>
              <video src={listing.video_url} controls playsInline className="mx-auto max-h-[70vh] rounded-2xl" />
            </section>
          )}
          <section>
            <h2 className="text-xl font-semibold">{d.amenities}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {listing.amenities.map((a) => (
                <li key={a} className="flex items-center gap-2">
                  <span className="text-g-green">✓</span> {tx(AMENITY_LABEL[a], lang) || a}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold">{d.rules}</h2>
            <p className="mt-3 text-sm text-muted">
              {d.checkin_from} {listing.checkin_time} · {d.checkout_until} {listing.checkout_time}
            </p>
            {tx(listing.house_rules, lang) && <p className="mt-2 text-sm whitespace-pre-line">{tx(listing.house_rules, lang)}</p>}
          </section>
          <section>
            <h2 className="text-xl font-semibold">{d.location}</h2>
            <p className="mt-2 text-sm text-muted">{listing.address ?? listing.comune}</p>
            <iframe
              title="map"
              className="mt-3 h-72 w-full rounded-2xl border border-line"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                listing.lat && listing.lng ? `${listing.lat},${listing.lng}` : `${listing.address ?? ""} ${listing.comune}`,
              )}&z=15&output=embed`}
            />
          </section>
          <p className="text-xs text-muted">
            {listing.cin && <>{d.cin}: {listing.cin}</>}
            {listing.citra && <> · {d.citra}: {listing.citra}</>}
          </p>
        </div>
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <BookingWidget
            lang={lang}
            d={d}
            listing={listing}
            settings={settings}
            busy={busy}
            today={todayRome()}
            initial={{ checkin: isValidDay(ci) ? ci : undefined, checkout: isValidDay(co) ? co : undefined, guests: Number(one("guests")) || undefined, promo: one("codice")?.slice(0, 30).toUpperCase(), invitedBy: friend }}
          />
        </aside>
      </div>

      <BookBar price={`${d.from_night} ${eur(minPrice(listing), lang)} / ${d.per_night}`} label={c.book_bar} leaveRoom={!!settings.whatsapp} />

      {others.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-semibold">{d.all_apartments}</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((l) => (
              <ListingCard key={l.id} listing={l} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
