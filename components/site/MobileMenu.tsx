"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon } from "./Icon";

/** Phone menu. A <details>, so it opens even before the page's scripts have loaded. */
export function MobileMenu({ links, label }: { links: [string, string][]; label: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (el?.open && (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node))) el.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <details ref={ref} className="lg:hidden">
      <summary aria-label={label} className="-mr-2 flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-lg [&::-webkit-details-marker]:hidden">
        <Icon name="menu" className="h-7 w-7" />
      </summary>
      <nav className="absolute inset-x-0 top-full border-b border-line bg-white px-4 pb-3 shadow-lg">
        {links.map(([href, text]) => (
          <Link key={href} href={href} onClick={() => ref.current && (ref.current.open = false)} className="flex min-h-12 items-center border-t border-line text-[17px] font-medium">
            {text}
          </Link>
        ))}
      </nav>
    </details>
  );
}
