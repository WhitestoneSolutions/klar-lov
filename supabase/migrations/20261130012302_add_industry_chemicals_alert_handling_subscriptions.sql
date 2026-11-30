/*
# Commercial upgrade: industry groups, chemical register, alert handling, subscriptions

1. Plain-English explanation
   Upgrades Klar Lov from prototype to a commercial HSE service:
   - Companies get an industry group (Bygg & Håndverk, Servering & Mat,
     Butikk & Handel, Kontor & Tjenester) used for automatic risk assessments,
     and a flag for having no dangerous chemicals (exemption certificate).
   - A chemical register (stoffkartotek) per company with safety datasheet
     uploads (small PDFs stored as base64 text).
   - Whistleblowing alerts get handling status, a per-step progress record
     (the legally required step-by-step guide), and a two-way anonymous chat.
   - Subscriptions track the chosen plan and billing email from the payment
     screen (demo activation until real Stripe keys are connected).

2. Modified Tables
   - `companies`
     - `industry_group` (text) — one of: bygg | servering | butikk | kontor
     - `no_chemicals` (boolean, default false) — exemption from Stoffkartotek
   - `alerts`
     - `status` (text, default 'ny') — ny | under_behandling | lukket
     - `steps` (jsonb, default '{}') — completed guide steps: { [stepKey]: { done, note, done_at } }

3. New Tables
   - `chemicals` (Stoffkartotek entries)
     - `id` (uuid, primary key)
     - `company_id` (uuid, foreign key to companies, not null)
     - `name` (text, not null) — product name, e.g. "Trell lim"
     - `area_of_use` (text) — where/how it is used
     - `datasheet_name` (text) — original file name of uploaded PDF
     - `datasheet_data` (text) — base64-encoded PDF (small files)
     - `created_at` (timestamp)
   - `alert_messages` (anonymous two-way chat on an alert)
     - `id` (uuid, primary key)
     - `alert_id` (uuid, foreign key to alerts, not null)
     - `sender` (text, not null) — 'leder' or 'varsler'
     - `body` (text, not null)
     - `created_at` (timestamp)
   - `subscriptions` (chosen plan from payment screen)
     - `id` (uuid, primary key)
     - `company_id` (uuid, foreign key to companies, not null)
     - `plan` (text, not null) — 'liten' (1–4 ansatte) | 'stor' (5–50 ansatte)
     - `email` (text, not null)
     - `status` (text, default 'demo_aktiv') — demo_aktiv | aktiv
     - `created_at` (timestamp)

4. Security
   - Enable RLS on the three new tables.
   - Grant SELECT/INSERT/UPDATE/DELETE on new tables to `anon` + `authenticated`
     (single-tenant, no-auth app; alerts are anonymous by design).
   - CRUD policies mirror the existing public tables.

5. Important notes
   - `datasheet_data` is capped in the app (a few MB) — small PDFs only.
   - No destructive changes; only additive columns and new tables.
*/

ALTER TABLE companies ADD COLUMN IF NOT EXISTS industry_group text;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS no_chemicals boolean NOT NULL DEFAULT false;

ALTER TABLE alerts ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ny';
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS steps jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS chemicals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  area_of_use text,
  datasheet_name text,
  datasheet_data text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS alert_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id uuid NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  sender text NOT NULL,
  body text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  plan text NOT NULL,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'demo_aktiv',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chemicals ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON chemicals TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON alert_messages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON subscriptions TO anon, authenticated;

DROP POLICY IF EXISTS "Public read chemicals" ON chemicals;
CREATE POLICY "Public read chemicals" ON chemicals FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert chemicals" ON chemicals;
CREATE POLICY "Public insert chemicals" ON chemicals FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update chemicals" ON chemicals;
CREATE POLICY "Public update chemicals" ON chemicals FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete chemicals" ON chemicals;
CREATE POLICY "Public delete chemicals" ON chemicals FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read alert_messages" ON alert_messages;
CREATE POLICY "Public read alert_messages" ON alert_messages FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert alert_messages" ON alert_messages;
CREATE POLICY "Public insert alert_messages" ON alert_messages FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update alert_messages" ON alert_messages;
CREATE POLICY "Public update alert_messages" ON alert_messages FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete alert_messages" ON alert_messages;
CREATE POLICY "Public delete alert_messages" ON alert_messages FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read subscriptions" ON subscriptions;
CREATE POLICY "Public read subscriptions" ON subscriptions FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert subscriptions" ON subscriptions;
CREATE POLICY "Public insert subscriptions" ON subscriptions FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update subscriptions" ON subscriptions;
CREATE POLICY "Public update subscriptions" ON subscriptions FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete subscriptions" ON subscriptions;
CREATE POLICY "Public delete subscriptions" ON subscriptions FOR DELETE
TO anon, authenticated USING (true);
