/** Irina's logo, "abc affitti brevi case". The admin panel keeps the plain lettering from ../Logo. */
export function SiteLogo({ className }: { className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-abc.webp" alt="ABC Regia, affitti brevi case" width={520} height={341} className={`w-auto ${className}`} />;
}
