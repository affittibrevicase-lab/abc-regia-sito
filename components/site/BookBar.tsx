"use client";
import { useEffect, useState } from "react";
import { telLink } from "./ContactButtons";
import { Icon } from "./Icon";

/** Phone only: price, a call and the way to the dates in one slim row at the bottom, hidden while the booking card is on screen. */
export function BookBar({ price, unit, label, callLabel, phone }: { price: string; unit: string; label: string; callLabel: string; phone: string | null }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const form = document.getElementById("prenota");
    if (!form) return;
    const o = new IntersectionObserver(([e]) => setShow(!e.isIntersecting));
    o.observe(form);
    return () => o.disconnect();
  }, []);
  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-white px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="mr-auto leading-tight"><strong className="text-[17px]">{price}</strong><span className="block text-sm text-muted">{unit}</span></p>
      {phone && <a href={telLink(phone)} aria-label={`${callLabel} ${phone}`} className="btn-ghost w-13 px-0"><Icon name="phone" className="h-6 w-6" /></a>}
      <a href="#prenota" className="btn-red px-7 text-[17px]">{label}</a>
    </div>
  );
}
