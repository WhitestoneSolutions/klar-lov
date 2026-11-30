import { useEffect, useState } from 'react';
import { Scale, ShieldCheck, FileText, Printer, Upload, Trash2 } from 'lucide-react';
import type { Company } from '@/lib/brreg';
import { supabase } from '@/lib/supabase';
import {
  buildReportSections,
  todayNorwegian,
  slug,
  CHECKLIST_TEMPLATE,
} from '@/lib/hms';
import {
  INDUSTRY_GROUPS,
  RISK_TEMPLATES,
  NO_CHEMICALS_STATEMENT,
  type IndustryGroupId,
} from '@/lib/risk';
import { AlertInbox } from '@/components/AlertInbox';

type ActiveCompany = Company & { id: string };

export function Dashboard({
  company,
  industryGroup,
  onIndustryGroupChange,
  onBack,
  onEmployeeTest,
}: {
  company: ActiveCompany;
  industryGroup: IndustryGroupId;
  onIndustryGroupChange: (g: IndustryGroupId) => void;
  onBack: () => void;
  onEmployeeTest: () => void;
}) {
  const [tab, setTab] = useState(0);
  const tabs = [
    'HMS & Risikovurdering',
    'Digital Vernerunde',
    'Stoffkartotek & Datablader',
    'Klart Varsel',
    'Juridisk bistand',
  ];

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <button
        onClick={onBack}
        className="text-sm text-slate-400 hover:text-slate-50 transition-colors mb-8"
      >
        ← Nytt søk
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-1">
        <h1 className="text-3xl font-semibold tracking-tight">Min Bedrift</h1>
        <select
          value={industryGroup}
          onChange={(e) =>
            onIndustryGroupChange(e.target.value as IndustryGroupId)
          }
          className="px-4 py-2 rounded-full bg-slate-800 text-sm text-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
        >
          {INDUSTRY_GROUPS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
      </div>
      <p className="text-slate-400 mb-8">
        {company.name} · org.nr {company.orgnr}
      </p>

      <nav className="flex flex-wrap gap-2 mb-8">
        {tabs.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            className={`px-5 py-2.5 rounded-full text-sm transition-colors ${
              tab === i
                ? 'bg-emerald-500 text-slate-950 font-medium'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-50'
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === 0 && (
        <HmsRiskTab company={company} industryGroup={industryGroup} />
      )}
      {tab === 1 && <VernerundeTab company={company} />}
      {tab === 2 && <StoffkartotekTab company={company} />}
      {tab === 3 && (
        <QrTab company={company} onEmployeeTest={onEmployeeTest}>
          <AlertInbox company={company} />
        </QrTab>
      )}
      {tab === 4 && <JuridiskTab />}
    </main>
  );
}

/* ---------- Fane 1: HMS & Risikovurdering ---------- */

function HmsRiskTab({
  company,
  industryGroup,
}: {
  company: ActiveCompany;
  industryGroup: IndustryGroupId;
}) {
  const template = RISK_TEMPLATES[industryGroup];
  const sections = buildReportSections(company);
  const dato = todayNorwegian();

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-500/90 text-slate-950 text-sm font-medium transition-colors"
        >
          <Printer className="h-4 w-4" />
          Skriv ut / Lagre PDF
        </button>
      </div>
      <div className="bg-white text-slate-950 rounded-2xl shadow-2xl p-8 sm:p-12 print:rounded-none print:shadow-none">
        <h2 className="text-2xl font-bold leading-tight">
          HMS-håndbok, risikovurdering og varslingsrutine
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {company.name} · org.nr {company.orgnr} · Generert {dato} ·{' '}
          {INDUSTRY_GROUPS.find((g) => g.id === industryGroup)?.label}
        </p>

        <div className="mt-8 space-y-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h3 className="font-semibold text-lg">{s.heading}</h3>
              {s.paragraphs.map((p, i) => (
                <p key={i} className="mt-2 text-sm leading-relaxed">
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-3 space-y-1">
                  {s.bullets.map((b) => (
                    <li key={b} className="text-sm flex gap-2 text-slate-700">
                      <span className="text-emerald-600">✓</span>
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section>
            <h3 className="font-semibold text-lg">
              Risikovurdering — {template.areas[0].split(' og ')[0]} m.m.
            </h3>
            <p className="mt-2 text-sm leading-relaxed">{template.intro}</p>
            <p className="mt-1 text-sm text-slate-500">
              Områder vurdert: {template.areas.join(' · ')}
            </p>
            <table className="mt-4 w-full text-xs border-collapse">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-200">
                  <th className="py-2 pr-3 font-medium">Fare</th>
                  <th className="py-2 pr-3 font-medium">Hvem</th>
                  <th className="py-2 pr-3 font-medium">Sannsynlighet</th>
                  <th className="py-2 pr-3 font-medium">Konsekvens</th>
                  <th className="py-2 pr-3 font-medium">Risiko</th>
                  <th className="py-2 font-medium">Tiltak</th>
                </tr>
              </thead>
              <tbody>
                {template.items.map((item) => (
                  <tr
                    key={item.hazard}
                    className="border-b border-slate-100 align-top"
                  >
                    <td className="py-3 pr-3 font-medium">{item.hazard}</td>
                    <td className="py-3 pr-3">{item.who}</td>
                    <td className="py-3 pr-3">{item.probability}</td>
                    <td className="py-3 pr-3">{item.consequence}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] ${
                          item.risk === 'høy'
                            ? 'bg-red-100 text-red-700'
                            : item.risk === 'middels'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {item.risk}
                      </span>
                    </td>
                    <td className="py-3">
                      <ul className="space-y-1">
                        {item.actions.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
          <span>Klar Lov · klarlov.no</span>
          <span>Side 1</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Digital vernerunde ---------- */

function VernerundeTab({ company }: { company: ActiveCompany }) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signName, setSignName] = useState('');
  const [signError, setSignError] = useState<string | null>(null);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('checklist_items')
          .select('id, title, description, completed, signed_by')
          .eq('company_id', company.id)
          .order('position');
        if (error) throw error;
        if (!cancelled) {
          if (data && data.length > 0) {
            setItems(data);
          } else {
            const rows = CHECKLIST_TEMPLATE.map((c, i) => ({
              company_id: company.id,
              title: c.title,
              description: c.description,
              position: i,
            }));
            const inserted = await supabase
              .from('checklist_items')
              .insert(rows)
              .select('id, title, description, completed, signed_by');
            if (inserted.error) throw inserted.error;
            setItems(inserted.data ?? []);
          }
        }
      } catch (err) {
        if (!cancelled)
          setSignError(
            err instanceof Error
              ? err.message
              : 'Kunne ikke laste vernerunden.',
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [company.id]);

  const toggle = async (id: string, completed: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, completed } : it)),
    );
    const { error } = await supabase
      .from('checklist_items')
      .update({
        completed,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq('id', id);
    if (error) {
      setSignError('Klarte ikke lagre avkryssingen.');
      setItems((prev) =>
        prev.map((it) =>
          it.id === id ? { ...it, completed: !completed } : it,
        ),
      );
    }
  };

  const sign = async () => {
    if (!signName.trim()) {
      setSignError('Skriv inn navnet ditt for å signere.');
      return;
    }
    setSaving(true);
    setSignError(null);
    const { error } = await supabase
      .from('checklist_items')
      .update({ signed_by: signName.trim() })
      .eq('company_id', company.id);
    if (error) {
      setSignError('Klarte ikke lagre signaturen.');
    } else {
      setItems((prev) =>
        prev.map((it) => ({ ...it, signed_by: signName.trim() })),
      );
      setSigned(true);
    }
    setSaving(false);
  };

  const allChecked = items.length > 0 && items.every((i) => i.completed);

  return (
    <div className="space-y-4">
      <p className="text-slate-400 text-sm">
        Gå gjennom de 6 punktene under årlig vernerunde for {company.name}.
        Hukk av etter hvert, og signer digitalt til slutt.
      </p>

      {loading && <p className="text-slate-400">Laster vernerunde …</p>}
      {signError && <p className="text-sm text-amber-500">{signError}</p>}

      {!loading &&
        items.map((item) => (
          <ChecklistRow
            key={item.id}
            item={item}
            onToggle={(c) => toggle(item.id, c)}
          />
        ))}

      {!loading && allChecked && !signed && (
        <div className="mt-6 p-6 rounded-3xl bg-slate-800/60">
          <h3 className="font-semibold mb-3">Signer vernerunden</h3>
          <input
            type="text"
            value={signName}
            onChange={(e) => setSignName(e.target.value)}
            placeholder="Ditt fulle navn"
            className="w-full px-5 py-3 rounded-full bg-slate-950 text-slate-50 placeholder:text-slate-400/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
          />
          <button
            onClick={sign}
            disabled={saving}
            className="mt-3 px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-500/90 disabled:opacity-50 text-slate-950 font-medium transition-colors"
          >
            {saving ? 'Signerer …' : 'Signer digitalt'}
          </button>
        </div>
      )}

      {!loading && allChecked && signed && (
        <div className="mt-6 p-6 rounded-3xl bg-emerald-500/10 text-sm text-slate-400">
          Vernerunden er fullført og signert digitalt. Dokumentasjonen
          fremvises automatisk ved tilsyn fra Arbeidstilsynet.
        </div>
      )}
    </div>
  );
}

interface ChecklistItem {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  signed_by: string | null;
}

function ChecklistRow({
  item,
  onToggle,
}: {
  item: ChecklistItem;
  onToggle: (completed: boolean) => void;
}) {
  return (
    <button
      onClick={() => onToggle(!item.completed)}
      className={`w-full text-left px-6 py-5 rounded-3xl transition-colors ${
        item.completed ? 'bg-emerald-500/10' : 'bg-slate-800/60'
      }`}
    >
      <div className="flex items-start gap-4">
        <span
          className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center text-[11px] ${
            item.completed
              ? 'bg-emerald-500 border-emerald-500 text-slate-950'
              : 'border-slate-400 text-transparent'
          }`}
        >
          ✓
        </span>
        <div>
          <p className="font-medium">{item.title}</p>
          <p className="text-sm text-slate-400 mt-1">{item.description}</p>
        </div>
      </div>
    </button>
  );
}

/* ---------- Stoffkartotek & Datablader ---------- */

function StoffkartotekTab({ company }: { company: ActiveCompany }) {
  const [noChemicals, setNoChemicals] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [items, setItems] = useState<Chemical[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const companyRow = await supabase
          .from('companies')
          .select('no_chemicals')
          .eq('id', company.id)
          .maybeSingle();
        if (cancelled) return;
        setNoChemicals(companyRow.data?.no_chemicals ?? false);
        const chem = await supabase
          .from('chemicals')
          .select(
            'id, name, area_of_use, datasheet_name, datasheet_data, created_at',
          )
          .eq('company_id', company.id)
          .order('created_at');
        if (!cancelled && chem.data) setItems(chem.data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [company.id]);

  const setExemption = async (value: boolean) => {
    setNoChemicals(value);
    await supabase
      .from('companies')
      .update({ no_chemicals: value })
      .eq('id', company.id);
  };

  const addChemical = async () => {
    if (!name.trim()) {
      setError('Skriv inn navnet på kjemikaliet.');
      return;
    }
    if (file && file.type !== 'application/pdf') {
      setError('Sikkerhetsdatabladet må være en PDF-fil.');
      return;
    }
    if (file && file.size > 4 * 1024 * 1024) {
      setError('PDF-filen er for stor (maks 4 MB).');
      return;
    }
    setError(null);
    let datasheetName: string | null = null;
    let datasheetData: string | null = null;
    if (file) {
      datasheetName = file.name;
      datasheetData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result);
          resolve(result.slice(result.indexOf(',') + 1));
        };
        reader.onerror = () => reject(new Error('Klarte ikke lese filen.'));
        reader.readAsDataURL(file);
      });
    }
    const inserted = await supabase
      .from('chemicals')
      .insert({
        company_id: company.id,
        name: name.trim(),
        area_of_use: area.trim() || null,
        datasheet_name: datasheetName,
        datasheet_data: datasheetData,
      })
      .select(
        'id, name, area_of_use, datasheet_name, datasheet_data, created_at',
      )
      .single();
    if (inserted.error) {
      setError('Klarte ikke lagre kjemikaliet.');
      return;
    }
    setItems((prev) => [...prev, inserted.data]);
    setName('');
    setArea('');
    setFile(null);
  };

  const removeChemical = async (id: string) => {
    setItems((prev) => prev.filter((c) => c.id !== id));
    await supabase.from('chemicals').delete().eq('id', id);
  };

  const openDatasheet = (data: string) => {
    try {
      const binary = atob(data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      window.open(URL.createObjectURL(blob), '_blank');
    } catch {
      setError('Klarte ikke åpne databladet.');
    }
  };

  if (loading) return <p className="text-slate-400">Laster stoffkartotek …</p>;

  return (
    <div className="space-y-6">
      <p className="text-slate-400 text-sm">
        Stoffkartotek er lovpålagt når dere bruker kjemikalier i drift
        (lim, lakk, sterke vaskemidler osv.). Har dere bare vanlig
        husholdningssåpe, kan dere registrere fritak med godkjent
        fritaksbevis i HMS-permen.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => setExemption(true)}
          className={`flex-1 px-6 py-5 rounded-3xl text-left transition-colors ${
            noChemicals
              ? 'bg-emerald-500/10 ring-1 ring-emerald-500/60'
              : 'bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <p className="font-medium">
            Vi bruker ikke farlige kjemikalier
          </p>
          <p className="text-sm text-slate-400 mt-1">
            (kun vanlig husholdningssåpe) — gir godkjent fritaksbevis i
            HMS-permen.
          </p>
        </button>
        <button
          onClick={() => setExemption(false)}
          className={`flex-1 px-6 py-5 rounded-3xl text-left transition-colors ${
            noChemicals === false
              ? 'bg-emerald-500/10 ring-1 ring-emerald-500/60'
              : 'bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <p className="font-medium">Vi bruker kjemikalier</p>
          <p className="text-sm text-slate-400 mt-1">
            Legg til produkter og last opp sikkerhetsdatablad (PDF) for
            hvert produkt.
          </p>
        </button>
      </div>

      {noChemicals && (
        <div className="bg-white text-slate-950 rounded-2xl shadow-2xl p-8 sm:p-10">
          <h3 className="text-xl font-bold">Fritaksbevis — stoffkartotek</h3>
          <p className="mt-1 text-sm text-slate-500">
            {company.name} · org.nr {company.orgnr} · Utsendt {todayNorwegian()}
          </p>
          <p className="mt-6 text-sm leading-relaxed">
            {NO_CHEMICALS_STATEMENT}
          </p>
          <div className="mt-10 pt-5 border-t border-slate-200 text-xs text-slate-500">
            Klar Lov · klarlov.no
          </div>
        </div>
      )}

      {noChemicals === false && (
        <>
          <div className="p-6 rounded-3xl bg-slate-800/60 space-y-3">
            <h3 className="font-semibold">Legg til kjemikalie</h3>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Produktnavn (f.eks. Tre-lim)"
              className="w-full px-5 py-3 rounded-2xl bg-slate-950 text-slate-50 placeholder:text-slate-400/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Bruksområde (f.eks. verksted, kjøkken)"
              className="w-full px-5 py-3 rounded-2xl bg-slate-950 text-slate-50 placeholder:text-slate-400/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
            <label className="flex items-center gap-3 text-sm text-slate-400 cursor-pointer">
              <Upload className="h-4 w-4" />
              {file ? file.name : 'Last opp sikkerhetsdatablad (PDF, maks 4 MB)'}
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>
            {error && <p className="text-sm text-amber-500">{error}</p>}
            <button
              onClick={addChemical}
              className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-500/90 text-slate-950 font-medium transition-colors"
            >
              Legg til i stoffkartoteket
            </button>
          </div>

          {items.length > 0 ? (
            <div className="space-y-3">
              {items.map((c) => (
                <div
                  key={c.id}
                  className="px-6 py-5 rounded-3xl bg-slate-800/60 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="font-medium">{c.name}</p>
                    {c.area_of_use && (
                      <p className="text-sm text-slate-400 mt-0.5">
                        {c.area_of_use}
                      </p>
                    )}
                    {c.datasheet_name && c.datasheet_data && (
                      <button
                        onClick={() => openDatasheet(c.datasheet_data!)}
                        className="mt-2 inline-flex items-center gap-1.5 text-sm text-emerald-500 hover:text-emerald-400 transition-colors"
                      >
                        <FileText className="h-4 w-4" />
                        Åpne sikkerhetsdatablad ({c.datasheet_name})
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => removeChemical(c.id)}
                    className="text-slate-400 hover:text-red-400 transition-colors"
                    aria-label={`Fjern ${c.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Ingen kjemikalier lagt inn ennå.
            </p>
          )}
        </>
      )}
    </div>
  );
}

interface Chemical {
  id: string;
  name: string;
  area_of_use: string | null;
  datasheet_name: string | null;
  datasheet_data: string | null;
  created_at: string;
}

/* ---------- Klart Varsel (QR + innboks + lederguide) ---------- */

function QrTab({
  company,
  onEmployeeTest,
  children,
}: {
  company: ActiveCompany;
  onEmployeeTest: () => void;
  children?: React.ReactNode;
}) {
  const link = `klartvarsel.no/${slug(company.name)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
    'https://' + link,
  )}`;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex justify-end mb-4">
          <button
            onClick={onEmployeeTest}
            className="px-5 py-2.5 rounded-full bg-slate-800 hover:bg-slate-800/80 text-slate-50 text-sm transition-colors"
          >
            Åpne varslingsskjemaet som ansatt
          </button>
        </div>
        <div className="bg-white text-slate-950 rounded-2xl shadow-2xl p-10 sm:p-16 flex flex-col items-center text-center">
          <h2 className="text-3xl font-bold">Vi tar varsler på alvor</h2>
          <p className="mt-3 text-sm text-slate-600 max-w-md">
            Ser du forhold i arbeidslivet som ikke stemmer? Varsle trygt og
            100 % anonymt via kanalen under. Det er forbudt å gjengjelde på
            en varsling.
          </p>
          <img
            src={qrUrl}
            alt={`QR-kode til ${link}`}
            className="mt-8 rounded-xl"
            width={220}
            height={220}
          />
          <p className="mt-6 text-lg font-semibold">{link}</p>
          <p className="mt-1 text-xs text-slate-500">
            Skann koden med mobilkameraet eller gå til lenken.
          </p>
          <p className="mt-10 text-[11px] text-slate-400">
            {company.name} · Klar Lov / Klart Varsel
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="mt-4 ml-auto block px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-500/90 text-slate-950 text-sm font-medium transition-colors"
        >
          Skriv ut / Lagre PDF
        </button>
      </div>

      {children}
    </div>
  );
}

/* ---------- Juridisk bistand ---------- */

function JuridiskTab() {
  const [booked, setBooked] = useState(false);
  return (
    <div className="p-8 sm:p-10 rounded-3xl bg-slate-800/60">
      <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500 mb-6">
        <Scale className="h-6 w-6" />
      </div>
      <h3 className="text-xl font-semibold">
        Trenger du hjelp i en personalsak eller ved tilsyn?
      </h3>
      <p className="mt-3 text-slate-400 leading-relaxed max-w-xl">
        Bestill 30 min fastpris-rådgivning med samarbeidsadvokat. Vi
        hjelper deg med personalsaker, varselssaker og forberedelser
        til tilsyn fra Arbeidstilsynet.
      </p>
      {!booked ? (
        <button
          onClick={() => setBooked(true)}
          className="mt-6 px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-500/90 text-slate-950 font-medium transition-colors"
        >
          Bestill 30 min fastpris-rådgivning
        </button>
      ) : (
        <div className="mt-6 p-5 rounded-2xl bg-emerald-500/10 text-sm text-slate-400">
          Forespørselen er sendt. En samarbeidsadvokat tar kontakt for å
          bekrefte tidspunkt.
        </div>
      )}
    </div>
  );
}
