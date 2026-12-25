import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getListing, getListings, getSettings } from "@/lib/data";
import { AMENITY_LABEL, LANGS, isLang, t, tx } from "@/lib/i18n";
import { CardGrid } from "@/components/site/ApartmentsList";
import { Gallery } from "@/components/site/Gallery";
import { BookBar } from "@/components/site/BookBar";
import { Icon } from "@/components/site/Icon";
import { getClub } from "@/lib/club";
import { clubCopy, copy } from "@/lib/copy";
import { photosCoverFirst } from "@/lib/covers";
import { bedroomsLabel, guestsLabel, seaLabel } from "@/lib/facts";
import { eur, type Bookable } from "@/lib/pricing";
import { BookingWidget } from "@/components/site/BookingWidget";
import { cardData, minPrice } from "@/components/site/ListingCard";
import { JsonLd } from "@/components/JsonLd";
import { isWinterHome } from "@/lib/site-config";
import { SITE_URL } from "@/lib/site";
import { alternates } from "@/lib/seo";
import type { Listing } from "@/lib/types";

// Stored ready-made, so a tap on a card opens it at once. Busy dates are read fresh by the booking form.
export const revalidate = 300;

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

export default async function ListingPage({ params }: PageProps<"/[lang]/appartamenti/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const [all, settings, club] = await Promise.all([getListings(), getSettings(), getClub()]);
  const listing = all.find((l) => l.slug === slug);
  if (!listing) notFound();
  const d = t(lang);
  const c = copy(lang);
  const { site } = settings;
  const others = all.filter((l) => l.id !== listing.id).slice(0, 3);
  const url = `${SITE_URL}/${lang}/appartamenti/${slug}`;
  const description = tx(listing.description, lang) || tx(listing.summary, lang);
  // Some addresses already name the town.
  const where = listing.address?.includes(listing.comune) ? listing.address : [listing.address, listing.comune].filter(Boolean).join(", ");
  const facts = [
    ["waves", seaLabel(listing, lang)],
    ["users", guestsLabel(listing, lang)],
    ["bed", bedroomsLabel(listing, lang)],
    ["area", listing.sqm != null ? `${listing.sqm} m²` : null],
  ] as const;

  return (
    <div className="mx-auto max-w-6xl md:px-4 md:py-8">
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
      <Gallery photos={photosCoverFirst(listing, site)} name={listing.name} labels={{ all: d.show_all_photos, prev: c.prev, next: c.next, close: c.close }} />

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-10 px-4 md:mt-8 md:px-0 lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-[auto_1fr]">
        <div className="space-y-9">
          <section>
            <h1 className="text-[1.7rem] leading-tight md:text-4xl">{tx(listing.title, lang) || listing.name}</h1>
            <p className="mt-3 flex items-center gap-2"><Icon name="pin" className="h-5 w-5 text-red" />{where}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-4 sm:flex sm:flex-wrap sm:gap-x-8">
              {facts.map(([icon, label]) => label && (
                <li key={icon} className="flex items-center gap-2 font-medium"><Icon name={icon} className="h-6 w-6 text-brand" />{label}</li>
              ))}
            </ul>
          </section>
          {description && (
            <section>
              <h2 className="text-2xl">{d.overview}</h2>
              <p className="mt-3 max-w-[68ch] leading-relaxed whitespace-pre-line">{description}</p>
            </section>
          )}
          {listing.video_url && <video src={listing.video_url} controls playsInline preload="none" className="mx-auto max-h-[70vh] rounded-2xl" />}
          {listing.amenities.length > 0 && (
            <section>
              <h2 className="text-2xl">{d.amenities}</h2>
              <ul className="mt-3 grid gap-x-4 gap-y-3 grid-cols-2">
                {listing.amenities.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <Icon name="check" className="mt-0.5 h-5 w-5 text-brand" /> {tx(AMENITY_LABEL[a], lang) || a}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2 className="text-2xl">{d.rules}</h2>
            <p className="mt-3">{d.checkin_from} {listing.checkin_time}. {d.checkout_until} {listing.checkout_time}.</p>
            {tx(listing.house_rules, lang) && <p className="mt-2 whitespace-pre-line">{tx(listing.house_rules, lang)}</p>}
          </section>
        </div>
        <aside className="min-w-0 space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div id="prenota" className="scroll-mt-20">
          <Suspense fallback={<div className="card min-h-[560px] p-5"><h2 className="text-2xl">{d.book_title}</h2></div>}>
            <BookingWidget
              lang={lang}
              d={d}
              c={c}
              contacts={{ whatsapp: settings.whatsapp, phone: settings.phone }}
              welcome={club ? clubCopy(lang, club).c_welcome : null}
              listing={bookable(listing)}
              settings={{ tourist_tax: settings.tourist_tax, direct_discount_bps: settings.direct_discount_bps }}
            />
          </Suspense>
          </div>
          {isWinterHome(site, listing.id) && (
            <p className="rounded-2xl bg-soft p-5">
              {c.long_link}{" "}
              <Link href={`/${lang}/affitti-lunghi?casa=${listing.slug}`} className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">{c.long_link_btn}</Link>
            </p>
          )}
        </aside>
        <section>
          <h2 className="text-2xl">{d.location}</h2>
          <iframe
            title={`${d.location}: ${listing.address ?? listing.comune}`}
            className="mt-3 h-72 w-full rounded-2xl border border-line bg-soft lg:h-96"
            loading="lazy"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(
              listing.lat && listing.lng ? `${listing.lat},${listing.lng}` : `${listing.address ?? ""} ${listing.comune}`,
            )}&z=15&output=embed`}
          />
          <p className="mt-3 text-sm text-muted">
            {[listing.cin && `${d.cin}: ${listing.cin}`, listing.citra && `${d.citra}: ${listing.citra}`].filter(Boolean).join(", ")}
          </p>
        </section>
      </div>

      {others.length > 0 && (
        <section className="mt-12 px-4 md:px-0">
          <h2 className="text-2xl">{d.all_apartments}</h2>
          <CardGrid lang={lang} cards={others.map((l) => cardData(l, lang, site))} below />
        </section>
      )}

      <BookBar price={`${d.from_night} ${eur(minPrice(listing), lang)}`} unit={`/ ${d.per_night}`} label={c.book_bar} callLabel={c.call} phone={settings.phone} />
    </div>
  );
}

/** Only what the booking form needs reaches the browser: not the calendar links or other internal fields. */
function bookable({ id, slug, name, comune, max_guests, base_price_cents, cleaning_fee_cents, min_nights, season_prices }: Listing): Bookable {
  return { id, slug, name, comune, max_guests, base_price_cents, cleaning_fee_cents, min_nights, season_prices };
}
