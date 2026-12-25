-- =====================================================================
-- ABC Regia · Sito prenotazioni dirette · migrazione 0100_sito.sql
-- Va eseguita nello STESSO progetto Supabase del portale di gestione,
-- DOPO 0001_init.sql (usa public.is_admin() e, se esistono, houses e leads).
-- Soldi in centesimi, percentuali in basis points (1000 = 10 %).
-- =====================================================================

DO $$ BEGIN
  IF to_regprocedure('public.is_admin()') IS NULL THEN
    RAISE EXCEPTION 'Esegui prima 0001_init.sql del portale (manca public.is_admin())';
  END IF;
END $$;

-- ---------- Impostazioni del sito (una riga) ----------
CREATE TABLE public.sito_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'ABC Regia',
  company_vat TEXT,
  contact_email TEXT NOT NULL DEFAULT 'info@casaalmareliguria.it',
  notify_email TEXT,                       -- dove arrivano le richieste (se vuoto: contact_email)
  whatsapp TEXT CHECK (whatsapp IS NULL OR whatsapp ~ '^\+[0-9]{8,15}$'),
  phone TEXT,
  direct_discount_bps INTEGER NOT NULL DEFAULT 1000 CHECK (direct_discount_bps BETWEEN 0 AND 5000),
  -- {"Savona": {"cents_per_person_night": 200, "max_nights": 7, "exempt_under_age": 14}, ...}
  tourist_tax JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO public.sito_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- ---------- Appartamenti pubblicati sul sito ----------
CREATE TABLE public.sito_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  house_id UUID,                           -- collegamento a houses del portale (FK sotto, se esiste)
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  published BOOLEAN NOT NULL DEFAULT FALSE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  comune TEXT NOT NULL CHECK (comune IN ('Savona', 'Albisola Superiore', 'Albissola Marina')),
  address TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  sqm INTEGER CHECK (sqm IS NULL OR sqm BETWEEN 10 AND 1000),
  bedrooms SMALLINT CHECK (bedrooms IS NULL OR bedrooms BETWEEN 0 AND 20),
  bathrooms SMALLINT CHECK (bathrooms IS NULL OR bathrooms BETWEEN 0 AND 10),
  max_guests SMALLINT NOT NULL DEFAULT 4 CHECK (max_guests BETWEEN 1 AND 30),
  sea_distance_m INTEGER CHECK (sea_distance_m IS NULL OR sea_distance_m >= 0),
  cin TEXT CHECK (cin IS NULL OR cin ~ '^IT[0-9]{6}[A-Z][0-9A-Z]{5,12}$'),
  citra TEXT,
  title JSONB NOT NULL DEFAULT '{}'::jsonb,        -- {"it": "...", "en": "...", "ru": "..."}
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  description JSONB NOT NULL DEFAULT '{}'::jsonb,
  house_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  amenities TEXT[] NOT NULL DEFAULT '{}',
  base_price_cents INTEGER NOT NULL DEFAULT 10000 CHECK (base_price_cents BETWEEN 0 AND 10000000),
  cleaning_fee_cents INTEGER NOT NULL DEFAULT 8000 CHECK (cleaning_fee_cents BETWEEN 0 AND 1000000),
  min_nights SMALLINT NOT NULL DEFAULT 2 CHECK (min_nights BETWEEN 1 AND 60),
  checkin_time TEXT NOT NULL DEFAULT '15:00',
  checkout_time TEXT NOT NULL DEFAULT '10:00',
  video_url TEXT CHECK (video_url IS NULL OR video_url ~ '^https://'),
  booking_url TEXT CHECK (booking_url IS NULL OR booking_url ~ '^https://'),
  ical_import_url TEXT CHECK (ical_import_url IS NULL OR ical_import_url ~ '^https://'),
  ical_export_token UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  ical_last_sync TIMESTAMPTZ,
  ical_last_error TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_sito_listings_pub ON public.sito_listings(published, sort_order);

DO $$ BEGIN
  IF to_regclass('public.houses') IS NOT NULL THEN
    ALTER TABLE public.sito_listings ADD CONSTRAINT sito_listings_house_fk
      FOREIGN KEY (house_id) REFERENCES public.houses(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE TABLE public.sito_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.sito_listings(id) ON DELETE CASCADE,
  url TEXT NOT NULL CHECK (url ~ '^https://'),
  storage_path TEXT,                        -- se caricata nel bucket sito-foto
  alt JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_sito_photos_listing ON public.sito_photos(listing_id, sort_order);

CREATE TABLE public.sito_season_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.sito_listings(id) ON DELETE CASCADE,
  label TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,                   -- inclusa
  price_cents INTEGER NOT NULL CHECK (price_cents BETWEEN 0 AND 10000000),
  min_nights SMALLINT CHECK (min_nights IS NULL OR min_nights BETWEEN 1 AND 60),
  CHECK (end_date >= start_date)
);
CREATE INDEX idx_sito_season_listing ON public.sito_season_prices(listing_id, start_date);

-- ---------- Richieste degli ospiti ----------
CREATE TABLE public.sito_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES public.sito_listings(id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'breve' CHECK (kind IN ('breve', 'lungo')),
  checkin DATE,
  checkout DATE,
  adults SMALLINT NOT NULL DEFAULT 2 CHECK (adults BETWEEN 1 AND 30),
  children SMALLINT NOT NULL DEFAULT 0 CHECK (children BETWEEN 0 AND 20),
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 30),
  language TEXT NOT NULL DEFAULT 'it' CHECK (language IN ('it', 'en', 'ru')),
  message TEXT CHECK (message IS NULL OR char_length(message) <= 2000),
  source TEXT CHECK (source IS NULL OR char_length(source) <= 80),        -- "come ci hai conosciuto"
  invited_by TEXT CHECK (invited_by IS NULL OR char_length(invited_by) <= 120),
  utm TEXT CHECK (utm IS NULL OR char_length(utm) <= 300),
  promo_code TEXT,
  quote JSONB,
  total_cents INTEGER,
  status TEXT NOT NULL DEFAULT 'nuova' CHECK (status IN ('nuova', 'contattata', 'confermata', 'rifiutata', 'annullata')),
  admin_notes TEXT CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 5000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (kind = 'lungo' OR (checkin IS NOT NULL AND checkout > checkin))
);
CREATE INDEX idx_sito_requests_status ON public.sito_requests(status, created_at DESC);

-- ---------- Calendario: periodi occupati ----------
-- end_date = giorno di partenza (esclusa), come negli iCal.
CREATE TABLE public.sito_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.sito_listings(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('manuale', 'diretta', 'booking', 'ical')),
  external_uid TEXT,
  guest_name TEXT,
  note TEXT,
  request_id UUID REFERENCES public.sito_requests(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date)
);
CREATE INDEX idx_sito_blocks_listing ON public.sito_blocks(listing_id, start_date);
CREATE UNIQUE INDEX idx_sito_blocks_ext ON public.sito_blocks(listing_id, source, external_uid) WHERE external_uid IS NOT NULL;

-- ---------- Codici sconto ----------
CREATE TABLE public.sito_promo_codes (
  code TEXT PRIMARY KEY CHECK (code ~ '^[A-Z0-9_-]{3,30}$'),
  description TEXT,
  discount_bps INTEGER NOT NULL CHECK (discount_bps BETWEEN 1 AND 5000),
  valid_from DATE,
  valid_to DATE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  uses INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- Proprietari dal sito (copiati in leads del portale, se esiste) ----------
CREATE TABLE public.sito_owner_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email TEXT CHECK (email IS NULL OR email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  phone TEXT,
  comune TEXT,
  address TEXT,
  bedrooms SMALLINT,
  sea BOOLEAN,
  estimate_cents INTEGER,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

DO $$ BEGIN
  IF to_regclass('public.leads') IS NOT NULL THEN
    EXECUTE $f$
      CREATE OR REPLACE FUNCTION public.sito_owner_lead_to_leads()
      RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $b$
      DECLARE v_phone TEXT := regexp_replace(COALESCE(NEW.phone, ''), '[^0-9+]', '', 'g');
      BEGIN
        IF v_phone <> '' AND left(v_phone, 1) <> '+' THEN
          v_phone := '+39' || ltrim(v_phone, '0');
        END IF;
        IF v_phone !~ '^\+[0-9]{8,15}$' THEN v_phone := NULL; END IF;
        BEGIN
          INSERT INTO public.leads (full_name, phone, email, comune, address, source, source_detail,
                                    est_season_gross_cents, notes)
          VALUES (NEW.full_name, v_phone, NEW.email,
                  CASE WHEN NEW.comune IN ('Savona','Albisola Superiore','Albissola Marina') THEN NEW.comune ELSE 'Altro' END,
                  left(NEW.address, 250), 'sito', 'Calcolatore sito', NEW.estimate_cents,
                  left(concat_ws(E'\n', 'Camere: ' || NEW.bedrooms, CASE WHEN NEW.sea THEN 'Vista/vicino mare' END,
                                 'Tel: ' || NEW.phone, NEW.message), 5000));
        EXCEPTION WHEN others THEN
          -- Non bloccare il sito se i dati non passano i controlli di leads: resta in sito_owner_leads.
          RAISE WARNING 'lead non copiato: %', SQLERRM;
        END;
        RETURN NEW;
      END;
      $b$;
    $f$;
    CREATE TRIGGER trg_sito_owner_lead AFTER INSERT ON public.sito_owner_leads
      FOR EACH ROW EXECUTE FUNCTION public.sito_owner_lead_to_leads();
  END IF;
END $$;

-- ---------- updated_at ----------
CREATE OR REPLACE FUNCTION public.sito_touch() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at := NOW(); RETURN NEW; END; $$;
CREATE TRIGGER trg_sito_listings_touch BEFORE UPDATE ON public.sito_listings FOR EACH ROW EXECUTE FUNCTION public.sito_touch();
CREATE TRIGGER trg_sito_requests_touch BEFORE UPDATE ON public.sito_requests FOR EACH ROW EXECUTE FUNCTION public.sito_touch();
CREATE TRIGGER trg_sito_settings_touch BEFORE UPDATE ON public.sito_settings FOR EACH ROW EXECUTE FUNCTION public.sito_touch();

-- ---------- Date occupate: solo date, senza nomi (pubblico) ----------
CREATE OR REPLACE FUNCTION public.sito_busy_dates(p_listing UUID, p_from DATE)
RETURNS TABLE (start_date DATE, end_date DATE)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT b.start_date, b.end_date
  FROM public.sito_blocks b
  JOIN public.sito_listings l ON l.id = b.listing_id AND l.published
  WHERE b.listing_id = p_listing AND b.end_date > p_from
  ORDER BY b.start_date;
$$;
REVOKE ALL ON FUNCTION public.sito_busy_dates(UUID, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sito_busy_dates(UUID, DATE) TO anon, authenticated;


-- is_admin() non è eseguibile da anon (0008_security_hardening). Le policy lette anche dal pubblico
-- usano questo wrapper SECURITY DEFINER: per un visitatore anonimo restituisce semplicemente FALSE.
CREATE OR REPLACE FUNCTION public.sito_is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_admin();
$$;
REVOKE ALL ON FUNCTION public.sito_is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sito_is_admin() TO anon, authenticated;

-- ---------- RLS ----------
ALTER TABLE public.sito_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sito_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sito_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sito_season_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sito_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sito_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sito_promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sito_owner_leads ENABLE ROW LEVEL SECURITY;

-- Pubblico: legge impostazioni e case pubblicate (con foto e prezzi). Niente altro.
CREATE POLICY sito_settings_read ON public.sito_settings FOR SELECT USING (TRUE);
CREATE POLICY sito_listings_read ON public.sito_listings FOR SELECT USING (published OR public.sito_is_admin());
CREATE POLICY sito_photos_read ON public.sito_photos FOR SELECT
  USING (public.sito_is_admin() OR EXISTS (SELECT 1 FROM public.sito_listings l WHERE l.id = listing_id AND l.published));
CREATE POLICY sito_season_read ON public.sito_season_prices FOR SELECT
  USING (public.sito_is_admin() OR EXISTS (SELECT 1 FROM public.sito_listings l WHERE l.id = listing_id AND l.published));

-- Admin: tutto.
CREATE POLICY sito_settings_admin ON public.sito_settings FOR UPDATE USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
CREATE POLICY sito_listings_admin ON public.sito_listings FOR ALL USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
CREATE POLICY sito_photos_admin ON public.sito_photos FOR ALL USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
CREATE POLICY sito_season_admin ON public.sito_season_prices FOR ALL USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
CREATE POLICY sito_requests_admin ON public.sito_requests FOR ALL USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
CREATE POLICY sito_blocks_admin ON public.sito_blocks FOR ALL USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
CREATE POLICY sito_promo_admin ON public.sito_promo_codes FOR ALL USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
CREATE POLICY sito_owner_leads_admin ON public.sito_owner_leads FOR ALL USING (public.sito_is_admin()) WITH CHECK (public.sito_is_admin());
-- Le richieste degli ospiti, i codici sconto e i feed iCal passano dal server con la chiave service_role.

-- ---------- Storage: foto pubbliche ----------
INSERT INTO storage.buckets (id, name, public) VALUES ('sito-foto', 'sito-foto', TRUE) ON CONFLICT (id) DO NOTHING;
CREATE POLICY sito_foto_admin_insert ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'sito-foto' AND public.sito_is_admin());
CREATE POLICY sito_foto_admin_update ON storage.objects FOR UPDATE USING (bucket_id = 'sito-foto' AND public.sito_is_admin());
CREATE POLICY sito_foto_admin_delete ON storage.objects FOR DELETE USING (bucket_id = 'sito-foto' AND public.sito_is_admin());

-- ---------- Contatore utilizzi codice sconto (chiamato dal server) ----------
CREATE OR REPLACE FUNCTION public.sito_promo_used(p_code TEXT) RETURNS VOID
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.sito_promo_codes SET uses = uses + 1 WHERE code = p_code;
$$;
REVOKE ALL ON FUNCTION public.sito_promo_used(TEXT) FROM PUBLIC, anon, authenticated;
