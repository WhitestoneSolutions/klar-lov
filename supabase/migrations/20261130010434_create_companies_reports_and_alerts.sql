/*
# Create companies, reports and alerts tables (single-tenant, no auth)

1. Plain-English explanation
   Klar Lov is a self-service HSE (HMS) SaaS prototype without user accounts.
   Companies are created when a user activates the service after finding them
   in the Brønnøysund registers. Each company gets one HSE report document
   and can receive employee whistleblowing alerts through Klart Varsel.

2. New Tables
   - `companies`
     - `id` (uuid, primary key)
     - `orgnr` (text, unique, not null) — Norwegian organization number
     - `name` (text, not null) — company name
     - `industry` (text) — business line from the register
     - `employee_count` (integer) — number of employees
     - `municipality` (text) — where the company is registered
     - `created_at` (timestamp)
   - `reports` (the generated HSE / whistleblowing routine document)
     - `id` (uuid, primary key)
     - `company_id` (uuid, foreign key to companies, not null)
     - `title` (text, not null)
     - `content` (jsonb, not null) — structured document sections
     - `created_at` (timestamp)
   - `checklist_items` (digital vernerunde checklist per company)
     - `id` (uuid, primary key)
     - `company_id` (uuid, foreign key to companies, not null)
     - `title` (text, not null)
     - `description` (text)
     - `completed` (boolean, default false)
     - `signed_by` (text)
     - `completed_at` (timestamp)
     - `position` (integer, ordering)
   - `alerts` (whistleblowing submissions from employees)
     - `id` (uuid, primary key)
     - `company_id` (uuid, foreign key to companies, not null)
     - `code` (text, not null) — anonymous follow-up code, e.g. KL-8492
     - `category` (text, not null)
     - `recipient` (text, not null)
     - `anonymous` (boolean, default true)
     - `sender_name` (text) — null when anonymous
     - `message` (text, not null)
     - `created_at` (timestamp)

3. Security
   - Enable RLS on all four tables.
   - Grant SELECT/INSERT/UPDATE/DELETE to `anon` and `authenticated` (no auth in app).
   - Allow anon + authenticated CRUD because this is an intentionally shared,
     public single-tenant prototype (alerts are anonymous by design).

4. Important notes
   - `checklist_items` are seeded per company in the app when a company is
     activated (6 standard HSE points).
   - The alert `code` lets the employee follow up without revealing identity.
*/

CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  orgnr text UNIQUE NOT NULL,
  name text NOT NULL,
  industry text,
  employee_count integer,
  municipality text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title text NOT NULL,
  content jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  completed boolean NOT NULL DEFAULT false,
  signed_by text,
  completed_at timestamptz,
  position integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code text NOT NULL,
  category text NOT NULL,
  recipient text NOT NULL,
  anonymous boolean NOT NULL DEFAULT true,
  sender_name text,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON companies TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON reports TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON checklist_items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON alerts TO anon, authenticated;

DROP POLICY IF EXISTS "Public read companies" ON companies;
CREATE POLICY "Public read companies" ON companies FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert companies" ON companies;
CREATE POLICY "Public insert companies" ON companies FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update companies" ON companies;
CREATE POLICY "Public update companies" ON companies FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete companies" ON companies;
CREATE POLICY "Public delete companies" ON companies FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read reports" ON reports;
CREATE POLICY "Public read reports" ON reports FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert reports" ON reports;
CREATE POLICY "Public insert reports" ON reports FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update reports" ON reports;
CREATE POLICY "Public update reports" ON reports FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete reports" ON reports;
CREATE POLICY "Public delete reports" ON reports FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read checklist" ON checklist_items;
CREATE POLICY "Public read checklist" ON checklist_items FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert checklist" ON checklist_items;
CREATE POLICY "Public insert checklist" ON checklist_items
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update checklist" ON checklist_items;
CREATE POLICY "Public update checklist" ON checklist_items FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete checklist" ON checklist_items;
CREATE POLICY "Public delete checklist" ON checklist_items FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read alerts" ON alerts;
CREATE POLICY "Public read alerts" ON alerts FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert alerts" ON alerts;
CREATE POLICY "Public insert alerts" ON alerts FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update alerts" ON alerts;
CREATE POLICY "Public update alerts" ON alerts FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete alerts" ON alerts;
CREATE POLICY "Public delete alerts" ON alerts FOR DELETE
TO anon, authenticated USING (true);
