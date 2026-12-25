import { Icon } from "./Icon";

export type Contacts = { whatsapp: string | null; phone: string | null };

export const waLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
export const telLink = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`shrink-0 ${className}`}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
    </svg>
  );
}

/** The two ways to book: a WhatsApp message with everything already written in it, or a call. Shows only the numbers set in the panel. */
export function ContactButtons({ contacts, text, labels, className = "" }: { contacts: Contacts; text: string; labels: { write: string; call: string }; className?: string }) {
  const { whatsapp, phone } = contacts;
  if (!whatsapp && !phone) return null;
  return (
    <div className={`grid gap-3 ${className}`}>
      {whatsapp && (
        <a href={waLink(whatsapp, text)} target="_blank" rel="noopener" className="btn min-h-14! px-3! bg-[#0f7a3d] text-[17px] text-white hover:bg-[#0b6130]">
          <WhatsAppIcon />
          {labels.write}
        </a>
      )}
      {phone && (
        <a href={telLink(phone)} className="btn-ghost min-h-14! px-3! text-[17px]">
          <Icon name="phone" className="h-6 w-6" />
          {labels.call} <span className="whitespace-nowrap">{phone}</span>
        </a>
      )}
    </div>
  );
}
