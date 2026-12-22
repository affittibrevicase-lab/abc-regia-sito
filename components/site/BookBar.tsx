"use client";
import { useEffect, useState } from "react";

/** Phone only: price and a booking button at the bottom, hidden while the booking form is on screen. */
export function BookBar({ price, label, leaveRoom }: { price: string; label: string; leaveRoom: boolean }) {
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
    <div className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-cream py-3 pl-4 lg:hidden ${leaveRoom ? "pr-22" : "pr-4"}`}>
      <strong>{price}</strong>
      <a href="#prenota" className="btn-primary min-h-12">{label}</a>
    </div>
  );
}
