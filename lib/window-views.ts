import type { I18nText, Listing } from "./types";

// What guests see behind the shutters on the home page. `photo` is a piece of the photo's file name;
// if that photo is gone, or the apartment is not listed here, the window shows its cover photo and name.
const VIEWS: Record<string, { photo: string; label: I18nText; position?: string }> = {
  "villa-cattaneo": { photo: "villacattaneo-01", label: { it: "Palme e mare", en: "Palms and sea", ru: "Пальмы и море" } },
  "lemon-paradise": { photo: "lemon-paradise-01", label: { it: "Città, colline e golfo", en: "Town, hills and bay", ru: "Город, холмы, залив" } },
  "casa-balbi-al-mare": { photo: "casabalbi-10", label: { it: "Giardino sul lungomare", en: "Seafront garden", ru: "Сад у набережной" } },
  ellera: { photo: "ellera-05", label: { it: "Il campanile del borgo", en: "The village bell tower", ru: "Колокольня в деревне" }, position: "88% 50%" },
  "nido-del-golf": { photo: "1797885232897", label: { it: "Colazione in terrazza", en: "Breakfast on the terrace", ru: "Завтрак на террасе" } },
  "il-principe": { photo: "principe-01", label: { it: "Salotto in centro", en: "Living room in town", ru: "Гостиная в центре" } },
};

export function windowView(l: Listing): { url: string | null; label: I18nText; position: string } {
  const v = VIEWS[l.slug];
  const found = v && l.photos.find((p) => p.url.includes(v.photo));
  if (v && found) return { url: found.url, label: v.label, position: v.position ?? "50% 50%" };
  return { url: l.photos[0]?.url ?? null, label: { it: l.name }, position: "50% 50%" };
}
