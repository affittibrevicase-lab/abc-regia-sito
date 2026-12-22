import { z } from "zod";
import { hasSupabase } from "@/lib/supabase/env";
import { serviceClient } from "@/lib/supabase/admin";
import { getSettings } from "@/lib/data";
import { sendEmail, sendTelegram } from "@/lib/notify";
import { eur } from "@/lib/pricing";

const Body = z
  .object({
    full_name: z.string().trim().min(2).max(120),
    email: z.email().max(200).nullable().optional(),
    phone: z.string().trim().min(6).max(30).nullable().optional(),
    comune: z.string().max(40),
    address: z.string().max(250).nullable().optional(),
    bedrooms: z.number().int().min(0).max(20),
    sea: z.boolean(),
    estimate_cents: z.number().int().min(0).max(100000000),
    message: z.string().max(2000).nullable().optional(),
    website: z.string().nullable().optional(),
  })
  .refine((b) => b.email || b.phone);

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  const { website, ...b } = parsed.data;
  if (website) return Response.json({ ok: true });
  if (hasSupabase()) {
    const { error } = await serviceClient().from("sito_owner_leads").insert(b);
    if (error) {
      console.error(error);
      return Response.json({ ok: false }, { status: 500 });
    }
  } else console.log("[demo] proprietario", b);
  const text = `Nuovo proprietario dal sito\n${b.full_name}\nTel: ${b.phone ?? "-"}\nEmail: ${b.email ?? "-"}\n${b.comune}, ${b.address ?? ""}\nCamere: ${b.bedrooms}${b.sea ? ", vista/vicino mare" : ""}\nStima: ${eur(b.estimate_cents)}\n${b.message ?? ""}`;
  const s = await getSettings();
  await Promise.all([sendEmail(s.notify_email || process.env.NOTIFY_EMAIL || s.contact_email, `Nuovo proprietario: ${b.full_name}`, text, b.email ?? undefined), sendTelegram(`🔑 ${text}`)]);
  return Response.json({ ok: true });
}
