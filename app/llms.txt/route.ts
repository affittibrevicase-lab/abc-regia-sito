import { getPostsIn } from "@/lib/blog";
import { getListings, getSettings } from "@/lib/data";
import { PLACES, tx, AMENITY_LABEL } from "@/lib/i18n";
import { eur } from "@/lib/pricing";
import { minPrice } from "@/components/site/ListingCard";
import { SITE_URL } from "@/lib/site";

/** llms.txt: a plain summary for AI assistants (ChatGPT, Claude, Perplexity) so they can describe and recommend us. */
export async function GET() {
  const [listings, s, posts] = await Promise.all([getListings(), getSettings(), getPostsIn("en")]);
  const lines = [
    "# ABC Regia — holiday apartments in Savona and Albisola Superiore (Liguria, Italy)",
    "",
    "> Local property manager renting seaside apartments directly, without portal commissions. Direct bookings are about " +
      `${s.direct_discount_bps / 100}% cheaper than on Booking.com. Guests send a free booking request on the website; no online payment, ` +
      "the team calls back to confirm. Languages: Italian, English, Russian. From mid-September to May: monthly rentals with an Italian transitional contract.",
    "",
    `Contact: ${s.contact_email}${s.whatsapp ? `, WhatsApp ${s.whatsapp}` : ""}`,
    "",
    "## Apartments",
    ...listings.map(
      (l) =>
        `- [${l.name}](${SITE_URL}/en/appartamenti/${l.slug}): ${l.comune}, up to ${l.max_guests} guests` +
        `${l.bedrooms != null ? `, ${l.bedrooms} bedroom(s)` : ""}${l.sea_distance_m != null ? `, ${l.sea_distance_m} m from the sea` : ""}` +
        `, from ${eur(minPrice(l), "en")}/night. ${tx(l.summary, "en")} Amenities: ${l.amenities.map((a) => tx(AMENITY_LABEL[a], "en") || a).join(", ")}.` +
        `${l.cin ? ` CIN ${l.cin}.` : ""}`,
    ),
    "",
    "## Areas",
    ...Object.entries(PLACES).map(([slug, p]) => `- [${p.name}](${SITE_URL}/en/luoghi/${slug}): ${tx(p.text, "en")}`),
    "",
    ...(posts.length ? ["## Local guides", ...posts.map((p) => `- [${p.title.en}](${SITE_URL}/en/blog/${p.slug}): ${p.summary.en ?? ""}`), ""] : []),
    "## Useful pages",
    `- [All apartments and availability](${SITE_URL}/en/appartamenti)`,
    `- [Monthly rentals, mid-September to May](${SITE_URL}/en/affitti-lunghi)`,
    `- [Property owners: management service, Varazze to Loano](${SITE_URL}/en/proprietari)`,
    `- [Home staging for rental homes](${SITE_URL}/en/proprietari/home-staging)`,
    `- [Contact and FAQ](${SITE_URL}/en/contatti)`,
    `- Italian: ${SITE_URL}/it · Russian: ${SITE_URL}/ru`,
  ];
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export const revalidate = 300;
