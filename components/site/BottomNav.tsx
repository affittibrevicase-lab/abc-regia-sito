"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "./ContactButtons";
import { Icon, type IconName } from "./Icon";

/** Phone navigation within reach of the thumb. An apartment's page has the booking bar there instead: one next step per screen. */
export function BottomNav({ items, label }: { items: { href: string; text: string; icon: IconName | "whatsapp" }[]; label: string }) {
  const path = usePathname();
  if (/\/appartamenti\/./.test(path)) return null;
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ href, text, icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className="flex h-16 flex-col items-center justify-center gap-1 text-[13px] font-medium text-muted active:bg-tint aria-[current=page]:text-brand"
        >
          {icon === "whatsapp" ? <WhatsAppIcon className="h-6 w-6 text-[#0f7a3d]" /> : <Icon name={icon} className="h-6 w-6" />}
          {text}
        </Link>
      ))}
    </nav>
  );
}
