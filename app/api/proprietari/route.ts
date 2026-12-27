import { z } from "zod";
import { hasSupabase } from "@/lib/supabase/env";
import { serviceClient } from "@/lib/supabase/admin";
import { getSettings } from "@/lib/data";
import { LANGS } from "@/lib/i18n";
import { sendEmail, sendTelegram } from "@/lib/notify";
import { OWNER_SERVICES } from "@/lib/owners";
import { eur } from "@/lib/pricing";

const Body = z
  .object({
    full_name: z.string().trim().min(2).max(120),
    email: z.email().max(200).nullable().optional(),
    phone: z.string().trim().min(6).max(30).nullable().optional(),
    comune: z.string().max(40),
    service: z.enum(OWNER_SERVICES),
    language: z.enum(LANGS),
    bedrooms: z.number().int().min(0).max(20).nullable(),
    estimate_cents: z.number().int().min(0).max(100000000).nullable(),
    message: z.string().max(2000).nullable().optional(),
    website: z.string().nullable().optional(),
  })
  .refine((b) => b.email || b.phone);

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  const { website, service, language, ...rest } = parsed.data;
  if (website) return Response.json({ ok: true });
  // The table has no columns for these two, and a new one needs SQL run by hand in Supabase.
  const b = { ...rest, message: [`Servizio: ${service}, lingua: ${language}`, rest.message].filter(Boolean).join("\n") };
  if (hasSupabase()) {
    const { error } = await serviceClient().from("sito_owner_leads").insert(b);
    if (error) {
      console.error(error);
      return Response.json({ ok: false }, { status: 500 });
    }
  } else console.log("[demo] proprietario", b);
  const text = `Nuovo proprietario dal sito\n${b.full_name}\nTel: ${b.phone ?? "-"}\nEmail: ${b.email ?? "-"}\n${b.comune}${b.bedrooms != null ? `, camere: ${b.bedrooms}` : ""}${b.estimate_cents != null ? `\nCalcolo sul sito, estate, prima del compenso: ${eur(b.estimate_cents)}` : ""}\n${b.message}`;
  const s = await getSettings();
  await Promise.all([sendEmail(s.notify_email || process.env.NOTIFY_EMAIL || s.contact_email, `Nuovo proprietario: ${b.full_name}`, text, b.email ?? undefined), sendTelegram(`🔑 ${text}`)]);
  return Response.json({ ok: true });
}
