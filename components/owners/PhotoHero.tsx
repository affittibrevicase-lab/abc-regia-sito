import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/site/Icon";
import { OwnerPhoto, type OwnerPhotoName } from "./OwnerPhoto";

/** First screen: a photo with the headline on it and a blue panel of short points. On a phone the panel overlaps the bottom edge of the photo. */
export function PhotoHero({ photo, position = "", kicker, title, text, points, children }: { photo: OwnerPhotoName; position?: string; kicker?: string; title: string; text: string; points: [string, string, string][]; children: ReactNode }) {
  return (
    <section className="relative mx-auto max-w-6xl lg:px-4 lg:pt-6">
      <div className="relative isolate flex min-h-[27rem] items-end overflow-hidden lg:min-h-[36rem] lg:rounded-3xl">
        <OwnerPhoto name={photo} first sizes="(min-width: 1152px) 1120px, 100vw" className={`absolute inset-0 -z-10 h-full ${position}`} />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#081830]/85 via-[#081830]/50 to-transparent lg:bg-linear-to-tr lg:via-[#081830]/35 lg:to-60%" />
        <div className="hero-text w-full px-4 pt-24 pb-14 text-white lg:max-w-[42rem] lg:p-10">
          {kicker && <p className="mb-2 font-semibold">{kicker}</p>}
          <h1 className="text-[2.35rem] leading-[1.08] md:text-6xl">{title}</h1>
          <p className="mt-3 max-w-[34rem] text-[17px] md:text-xl">{text}</p>
          <div className="mt-5 grid gap-3 [text-shadow:none] sm:flex">{children}</div>
        </div>
      </div>
      <ul className="relative mx-3 -mt-8 grid grid-cols-2 gap-x-4 gap-y-5 rounded-2xl bg-brand p-5 text-white shadow-xl lg:absolute lg:top-14 lg:right-12 lg:m-0 lg:w-64 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-white/25 lg:px-6 lg:py-2">
        {points.map(([icon, name, note]) => (
          <li key={name} className="lg:py-4 lg:text-center">
            <Icon name={icon as IconName} className="h-8 w-8 lg:mx-auto" />
            <p className="mt-2 text-[17px] leading-snug font-bold">{name}</p>
            <p className="mt-0.5 text-[15px] leading-snug">{note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
