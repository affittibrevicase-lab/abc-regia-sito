import { WhatsAppIcon, waLink } from "./ContactButtons";

/** Wide screens only: phones have WhatsApp in the bar at the bottom. */
export function WhatsAppButton({ number, text }: { number: string | null; text: string }) {
  if (!number) return null;
  return (
    <a
      href={waLink(number, text)}
      target="_blank"
      rel="noopener"
      aria-label="WhatsApp"
      className="fixed right-5 bottom-5 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#0f7a3d] text-white shadow-lg hover:bg-[#0b6130] lg:flex"
    >
      <WhatsAppIcon className="h-8 w-8" />
    </a>
  );
}
