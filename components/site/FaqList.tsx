import { Icon } from "./Icon";
import { FAQ, tx } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function FaqList({ lang }: { lang: Lang }) {
  return (
    <div className="mt-3 divide-y divide-line">
      {FAQ.map((f) => (
        <details key={tx(f.q, "it")} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
            {tx(f.q, lang)}
            <Icon name="down" className="h-6 w-6 text-brand group-open:rotate-180" />
          </summary>
          <p className="pb-4 text-muted">{tx(f.a, lang)}</p>
        </details>
      ))}
    </div>
  );
}
