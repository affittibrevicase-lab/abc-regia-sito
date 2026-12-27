import Image from "next/image";
import { canResize } from "@/lib/image-hosts";

// Phones pack 3–4 pixels into each point; a photo at about 2 looks the same and loads several times faster. So `sizes` for phones names about 50–65% of the real width.
/** A photo that fills its (positioned) parent, resized for the visitor's screen. `sizes` = how wide it is shown. */
export function Pic({ src, alt, sizes, first = false, direct = false, className = "object-cover" }: { src: string; alt: string; sizes: string; first?: boolean; /** Not through the resizer, which is closed together with the guest site. */ direct?: boolean; className?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={70}
      unoptimized={direct || !canResize(src)}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : "low"}
      className={className}
    />
  );
}
