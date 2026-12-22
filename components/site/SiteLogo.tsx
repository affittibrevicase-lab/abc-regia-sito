import type { SiteConfig } from "@/lib/site-config";

export const BUILT_IN_LOGO = { url: "/logo-abc.webp", w: 520, h: 341 };

/** The logo uploaded in the admin panel, or the built-in "abc affitti brevi case". */
export function SiteLogo({ logo, className }: { logo: SiteConfig["logo"]; className: string }) {
  const { url, w, h } = logo ?? BUILT_IN_LOGO;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="ABC Regia, affitti brevi case" width={w} height={h} className={`w-auto max-w-56 object-contain object-left ${className}`} />;
}
