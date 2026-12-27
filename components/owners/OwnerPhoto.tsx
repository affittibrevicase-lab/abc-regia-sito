export type OwnerPhotoName = "colazione" | "letto-grigio" | "soggiorno" | "camera" | "cucina" | "bagno" | "letto" | "facciata";

/** A photo from public/owners, stored in two sizes. Served as a plain file, so it opens while the guest site and its photo resizer are closed. */
export function OwnerPhoto({ name, alt = "", sizes, first = false, className = "" }: { name: OwnerPhotoName; alt?: string; sizes: string; first?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/owners/${name}-1280.webp`}
      srcSet={`/owners/${name}-640.webp 640w, /owners/${name}-1280.webp 1280w`}
      sizes={sizes}
      width={1280}
      height={853}
      alt={alt}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : "auto"}
      className={`w-full object-cover ${className}`}
    />
  );
}
