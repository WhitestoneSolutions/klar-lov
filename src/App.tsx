import { useEffect, useState } from 'react';
import { Scale, ShieldCheck, FileText } from 'lucide-react';
import type { Company } from '@/lib/brreg';
import { supabase } from '@/lib/supabase';
import {
  buildReportSections,
  todayNorwegian,
  slug,
  CHECKLIST_TEMPLATE,
} from '@/lib/hms';
import {
  detectIndustryGroup,
  INDUSTRY_GROUPS,
  type IndustryGroupId,
} from '@/lib/risk';

type View = 'landing' | 'result' | 'payment' | 'dashboard' | 'employee';
type ActiveCompany = Company & { id: string };

export default function App() {
  const [view, setView] = useState<View>('landing');
  const [company, setCompany] = useState<ActiveCompany | null>(null);
  const [industryGroup, setIndustryGroup] = useState<IndustryGroupId>('kontor');

  const selectCompany = (c: Company) => {
    setCompany(c as ActiveCompany);
    setIndustryGroup(detectIndustryGroup(c.industry));
    setView('result');
  };

  const goHome = () => {
    setView('landing');
    setCompany(null);
  };

  const goDashboard = () => setView('dashboard');
  const goEmployee = () => setView('employee');

  const startActivation = async () => {
    if (!company) return;
    setView('payment');
    try {
      const existing = await supabase
        .from('companies')
        .select('id')
        .eq('orgnr', company.orgnr)
        .maybeSingle();
      if (existing.data?.id) {
        setCompany({ ...company, id: existing.data.id });
        return;
      }
      const inserted = await supabase
        .from('companies')
        .insert({
          orgnr: company.orgnr,
          name: company.name,
          industry: company.industry,
          employee_count: company.employeeCount,
          municipality: company.municipality,
          industry_group: industryGroup,
        })
        .select('id')
        .single();
      if (!inserted.error && inserted.data?.id) {
        setCompany({ ...company, id: inserted.data.id });
      }
    } catch {
      // dashbordet fungerer også uten lagring
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans">
      {view !== 'employee' && (
        <TopBar
          onHome={goHome}
          onDemo={goDashboard}
          onEmployeeTest={goEmployee}
        />
      )}

      {view === 'landing' && (
        <Landing onCompanySelected={selectCompany} />
      )}

      {view === 'result' && company && (
        <ResultView
          company={company}
          industryGroup={industryGroup}
          onIndustryGroupChange={setIndustryGroup}
          onBack={goHome}
          onActivate={startActivation}
        />
      )}

      {view === 'payment' && company && (
        <PaymentView
          company={company}
          industryGroup={industryGroup}
          onBack={goHome}
          onPaid={(plan, email) => {
            activate(company, plan, email);
            goDashboard();
          }}
        />
      )}

      {view === 'dashboard' && company && (
        <Dashboard
          company={company}
          industryGroup={industryGroup}
          onIndustryGroupChange={setIndustryGroup}
          onBack={goHome}
          onEmployeeTest={goEmployee}
        />
      )}

      {view === 'employee' && company && (
        <EmployeeView company={company} onBack={goHome} />
      )}

      {view === 'dashboard' && !company && (
        <DemoDashboardFallback onPick={goHome} />
      )}

      <footer className="border-t border-white/5 py-8 text-center text-sm text-slate-400">
        <div className="flex items-center justify-center gap-2">
          <Scale className="h-4 w-4 text-amber-500" />
          <span>Klar Lov — lovpålagt HMS på 5 minutter</span>
        </div>
      </footer>
    </div>
  );
}

async function activate(
  company: ActiveCompany,
  plan: 'liten' | 'stor',
  email: string,
) {
  try {
    const { data } = await supabase
      .from('companies')
      .select('id')
      .eq('orgnr', company.orgnr)
      .maybeSingle();
    const companyId =
      data?.id ??
      (
        await supabase
          .from('companies')
          .insert({
            orgnr: company.orgnr,
            name: company.name,
            industry: company.industry,
            employee_count: company.employeeCount,
            municipality: company.municipality,
          })
          .select('id')
          .single()
      ).data?.id;
    if (!companyId) return;
    await supabase.from('subscriptions').insert({
      company_id: companyId,
      plan,
      email,
      status: 'demo_aktiv',
    });
  } catch {
    // demo-aktivering fungerer også uten lagring
  }
}

/* ---------- TopBar ---------- */

function TopBar({
  onHome,
  onDemo,
  onEmployeeTest,
}: {
  onHome: () => void;
  onDemo: () => void;
  onEmployeeTest: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-slate-950/70 border-b border-white/5">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <button
          onClick={onHome}
          className="flex items-center gap-2.5 group"
        >
          <span className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-slate-800/80 transition-colors">
            <Scale className="h-5 w-5 text-amber-500" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            Klar Lov
          </span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={onEmployeeTest}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm text-slate-400 hover:text-slate-50 transition-colors"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Test Klart Varsel (Ansatt)
          </button>
          <button
            onClick={onDemo}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-500/90 hover:bg-emerald-500 text-slate-950 text-sm font-medium transition-colors"
          >
            <FileText className="h-4 w-4" />
            Demo-dashbord
          </button>
        </div>
      </div>
    </header>
  );
}

/* ---------- Demo fallback ---------- */

function DemoDashboardFallback({ onPick }: { onPick: () => void }) {
  return (
    <main className="max-w-3xl mx-auto px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold mb-4">
        Velg en bedrift først
      </h1>
      <p className="text-slate-400 mb-8">
        Demo-dashbordet vises for en konkret bedrift. Søk opp din bedrift
        (eller en annen) i Brønnøysundregistrene for å fortsette.
      </p>
      <button
        onClick={onPick}
        className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-500/90 text-slate-950 font-medium transition-colors"
      >
        Søk opp bedrift
      </button>
    </main>
  );
}

/* ---------- Landing ---------- */

function Landing({ onCompanySelected }: { onCompanySelected: (c: Company) => void }) {
  return (
    <main>
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-16 text-center">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
          Lovpålagt HMS og varsling{' '}
          <span className="text-emerald-500">på 5 minutter.</span>
        </h1>
        <p className="mt-6 text-lg text-slate-400 leading-relaxed">
          Slipp dyre konsulenter og uoversiktlige permer. Tast inn
          organisasjonsnummeret ditt, se hva loven krever av din bedrift,
          og gjør deg klar for Arbeidstilsynet.
        </p>
      </section>

      <CompanySearch onSelected={onCompanySelected} />

      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid sm:grid-cols-3 gap-8">
          <BenefitCard
            icon={<FileText className="h-5 w-5" />}
            title="Ferdig HMS-perm"
            body="Automatisk generert HMS-håndbok, bransjespesifikk risikovurdering og varslingsrutine — ferdig utfylt med din bedrifts opplysninger."
          />
          <BenefitCard
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Lovpålagt varslingskanal"
            body="Med 5 eller flere ansatte krever arbeidsmiljøloven skriftlig rutine og trygg varslingskanal. Du får QR-plakat og lederguide inkludert."
          />
          <BenefitCard
            icon={<Scale className="h-5 w-5" />}
            title="Trygghet ved tilsyn"
            body="Risikovurdering, vernerunde, stoffkartotek og signaturer er digitalt arkivert. Vis frem alt som påstand ved tilsyn fra Arbeidstilsynet."
          />
        </div>

        <div className="mt-16 max-w-3xl mx-auto rounded-3xl bg-slate-800/60 p-8 sm:p-10">
          <h2 className="text-xl font-semibold text-center">
            Enkel prising
          </h2>
          <div className="mt-8 grid sm:grid-cols-2 gap-6">
            <PriceCard
              price="399 kr/mnd"
              tier="1–4 ansatte"
              features={['HMS-håndbok og risikovurdering', 'Digital arkivering']}
            />
            <PriceCard
              price="499 kr/mnd"
              tier="5–50 ansatte"
              features={[
                'Alt i lille-pakken',
                'Klart Varsel varslingskanal + lederguide',
              ]}
              highlight
            />
          </div>
        </div>
      </section>
    </main>
  );
}

function BenefitCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="px-6 py-8 rounded-3xl bg-slate-800/40">
      <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-amber-500 mb-5">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-slate-400 leading-relaxed">{body}</p>
    </div>
  );
}

function PriceCard({
  price,
  tier,
  features,
  highlight,
}: {
  price: string;
  tier: string;
  features: string[];
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-7 rounded-2xl ${
        highlight ? 'bg-emerald-500/10' : 'bg-slate-950/40'
      }`}
    >
      <p className="text-sm text-slate-400">{tier}</p>
      <p
        className={`mt-2 text-2xl font-semibold ${
          highlight ? 'text-emerald-500' : 'text-slate-50'
        }`}
      >
        {price}
      </p>
      <ul className="mt-5 space-y-2">
        {features.map((f) => (
          <li key={f} className="text-sm text-slate-400 flex gap-2">
            <span className="text-emerald-500">✓</span>
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Company search ---------- */

function CompanySearch({
  onSelected,
}: {
  onSelected: (c: Company) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const { searchBrreg } = await import('@/lib/brreg');
      const found = await searchBrreg(query.trim());
      setResults(found);
      if (found.length === 0) setError('Ingen bedrifter fantes på søket.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Noe gikk galt under søket.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-6">
      <form
        onSubmit={run}
        className="flex flex-col sm:flex-row gap-3 items-stretch"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Firmanavn eller organisasjonsnummer"
          className="flex-1 px-6 py-4 rounded-full bg-slate-800 text-slate-50 placeholder:text-slate-400/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-4 rounded-full bg-emerald-500 hover:bg-emerald-500/90 disabled:opacity-50 text-slate-950 font-medium transition-colors"
        >
          {loading ? 'Søker …' : 'Se hva loven krever'}
        </button>
      </form>

      {error && (
        <p className="mt-4 text-center text-sm text-amber-500">{error}</p>
      )}

      {results.length > 0 && (
        <ul className="mt-6 divide-y divide-white/5 rounded-3xl bg-slate-800/60 overflow-hidden">
          {results.map((c) => (
            <li key={c.orgnr}>
              <button
                onClick={() => onSelected(c)}
                className="w-full text-left px-6 py-4 hover:bg-slate-800/80 transition-colors"
              >
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-slate-400">
                  {c.orgnr} · {c.industry}
                  {c.municipality ? ` · ${c.municipality}` : ''}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-center text-xs text-slate-400/80">
        Kilde: Brønnøysundregistrene (data.brreg.no)
      </p>
    </section>
  );
}

/* ---------- Result view ---------- */

function ResultView({
  company,
  industryGroup,
  onIndustryGroupChange,
  onBack,
  onActivate,
}: {
  company: Company;
  industryGroup: IndustryGroupId;
  onIndustryGroupChange: (g: IndustryGroupId) => void;
  onBack: () => void;
  onActivate: () => void;
}) {
  const has5Plus = company.employeeCount >= 5;
  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <button
        onClick={onBack}
        className="text-sm text-slate-400 hover:text-slate-50 transition-colors mb-8"
      >
        ← Nytt søk
      </button>

      <h1 className="text-3xl font-semibold tracking-tight">
        {company.name}
      </h1>
      <p className="mt-2 text-slate-400">
        Org.nr {company.orgnr} · {company.industry} ·{' '}
        {company.employeeCount} ansatte
        {company.municipality ? ` · ${company.municipality}` : ''}
      </p>

      <div className="mt-8 max-w-sm">
        <label className="text-sm text-slate-400 mb-2 block">
          Bransjegruppe (gjenkjent automatisk — bytt om nødvendig)
        </label>
        <select
          value={industryGroup}
          onChange={(e) =>
            onIndustryGroupChange(e.target.value as IndustryGroupId)
          }
          className="w-full px-5 py-3 rounded-2xl bg-slate-800 text-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
        >
          {INDUSTRY_GROUPS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      <h2 className="mt-12 text-sm uppercase tracking-wider text-slate-400">
        Lovkrav som gjelder for deres bedrift
      </h2>

      <div className="mt-4 space-y-4">
        <LawCard
          active
          title="Internkontrollforskriften"
          detail="1+ ansatt"
          points={[
            'Påkrevd HMS-håndbok',
            'Bransjespesifikk risikovurdering',
            'Årlig vernerunde',
          ]}
        />
        <LawCard
          active={has5Plus}
          highlight={has5Plus}
          title="Arbeidsmiljøloven § 2 A-6"
          detail="5+ ansatte"
          points={[
            'Påkrevd skriftlig varslingsrutine',
            'Trygg varslingskanal for ansatte',
          ]}
        />
      </div>

      <button
        onClick={onActivate}
        className="mt-10 w-full px-6 py-5 rounded-full bg-emerald-500 hover:bg-emerald-500/90 text-slate-950 text-lg font-semibold transition-colors"
      >
        Aktiver Klar Lov og generer dokumenter →
      </button>
      <p className="mt-3 text-center text-xs text-slate-400/80">
        Da HMS-håndbok, risikovurdering, varslingsrutine, vernerunde og
        varslingskanal settes opp for {company.name}.
      </p>
    </main>
  );
}

function LawCard({
  title,
  detail,
  points,
  active,
  highlight,
}: {
  title: string;
  detail: string;
  points: string[];
  active: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-6 rounded-3xl transition-colors ${
        active
          ? highlight
            ? 'bg-amber-500/10'
            : 'bg-emerald-500/10'
          : 'bg-slate-800/30 opacity-50'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold">{title}</h3>
        <span
          className={`text-xs px-3 py-1 rounded-full ${
            active
              ? 'bg-emerald-500/20 text-emerald-500'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          {detail}
        </span>
      </div>
      <ul className="mt-3 space-y-1">
        {points.map((p) => (
          <li key={p} className="text-sm text-slate-400 flex gap-2">
            <span className="text-emerald-500">✓</span>
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Payment view ---------- */

function PaymentView({
  company,
  industryGroup,
  onBack,
  onPaid,
}: {
  company: Company;
  industryGroup: IndustryGroupId;
  onBack: () => void;
  onPaid: (plan: 'liten' | 'stor', email: string) => void;
}) {
  const recommended = company.employeeCount >= 5 ? 'stor' : 'liten';
  const [plan, setPlan] = useState<'liten' | 'stor'>(recommended);
  const [email, setEmail] = useState('');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const demoActivate = async () => {
    if (!emailOk) {
      setError('Oppgi en gyldig e-postadresse for faktura og kvittering.');
      return;
    }
    setPaying(true);
    setError(null);
    // Ekte Stripe Checkout kobles her når Stripe-nøkler er lagt inn.
    // Flyten er allerede bygget for det: opprett sesong på serveren,
    // send brukeren til Stripe, og kall onPaid i webhook-vellykket.
    await new Promise((r) => setTimeout(r, 900));
    onPaid(plan, email.trim());
    setPaying(false);
  };

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <button
        onClick={onBack}
        className="text-sm text-slate-400 hover:text-slate-50 transition-colors mb-8"
      >
        ← Avbryt
      </button>

      <h1 className="text-3xl font-semibold tracking-tight">
        Aktiver {company.name}
      </h1>
      <p className="mt-2 text-slate-400">
        Velg pakke og oppgi e-post. Dokumentene genereres rett etter
        betaling.
      </p>

      <div className="mt-8 grid sm:grid-cols-2 gap-5">
        <button
          onClick={() => setPlan('liten')}
          className={`text-left p-7 rounded-3xl transition-colors ${
            plan === 'liten'
              ? 'bg-emerald-500/10 ring-1 ring-emerald-500/60'
              : 'bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <p className="text-sm text-slate-400">1–4 ansatte</p>
          <p className="mt-1 text-2xl font-semibold">399 kr/mnd</p>
          <ul className="mt-4 space-y-1 text-sm text-slate-400">
            <li>✓ HMS-håndbok og risikovurdering</li>
            <li>✓ Digital vernerunde</li>
            <li>✓ Stoffkartotek</li>
          </ul>
        </button>
        <button
          onClick={() => setPlan('stor')}
          className={`relative text-left p-7 rounded-3xl transition-colors ${
            plan === 'stor'
              ? 'bg-emerald-500/10 ring-1 ring-emerald-500/60'
              : 'bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          {recommended === 'stor' && (
            <span className="absolute -top-2 right-4 text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500">
              Anbefalt for dere
            </span>
          )}
          <p className="text-sm text-slate-400">5–50 ansatte</p>
          <p className="mt-1 text-2xl font-semibold">499 kr/mnd</p>
          <ul className="mt-4 space-y-1 text-sm text-slate-400">
            <li>✓ Alt i lille-pakken</li>
            <li>✓ Klart Varsel + QR-plakat</li>
            <li>✓ Leder­guide ved mottatt varsel</li>
          </ul>
        </button>
      </div>

      <div className="mt-8">
        <label className="text-sm text-slate-400 mb-2 block">
          E-postadresse (kvittering og innlogging)
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="din@bedrift.no"
          className="w-full px-5 py-3.5 rounded-2xl bg-slate-800 text-slate-50 placeholder:text-slate-400/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
        />
      </div>

      {error && <p className="mt-4 text-sm text-amber-500">{error}</p>}

      <button
        onClick={demoActivate}
        disabled={paying}
        className="mt-8 w-full px-6 py-4 rounded-full bg-emerald-500 hover:bg-emerald-500/90 disabled:opacity-50 text-slate-950 font-semibold transition-colors"
      >
        {paying
          ? 'Behandler betaling …'
          : `Test-aktiver (Demo-betaling) — ${plan === 'liten' ? '399' : '499'} kr/mnd`}
      </button>
      <p className="mt-3 text-center text-xs text-slate-400/80">
        Neste steg er ekte Stripe Checkout. Demo-aktiveringen slår på hele
        tjenesten med en gang, uten kortbetaling.
      </p>
      <p className="mt-2 text-center text-xs text-slate-400/80">
        Bransjegruppe: {INDUSTRY_GROUPS.find((g) => g.id === industryGroup)?.label}
      </p>
    </main>
  );
}
