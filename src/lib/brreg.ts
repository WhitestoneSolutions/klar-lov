export interface BrregCompany {
  organisasjonsnummer: string;
  navn: string;
  naeringskode1?: { beskrivelse?: string };
  antallAnsatte?: number;
  forretningsadresse?: { kommunenavn?: string };
}

export interface Company {
  orgnr: string;
  name: string;
  industry: string;
  employeeCount: number;
  municipality: string;
}

export async function searchBrreg(query: string): Promise<Company[]> {
  const trimmed = query.replace(/\s/g, '');
  const isOrgNr = /^\d{9}$/.test(trimmed);
  const field = isOrgNr
    ? `organisasjonsnummer=${trimmed}`
    : `navn=${encodeURIComponent(query)}`;
  const url = `https://data.brreg.no/enhetsregisteret/api/enheter?${field}&size=8`;

  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Kunne ikke nå Brønnøysundregistrene');
  const data = await res.json();
  const enheter: BrregCompany[] = data._embedded?.enheter ?? [];
  return enheter.map((e) => ({
    orgnr: e.organisasjonsnummer,
    name: navnToTittel(e.navn),
    industry: e.naeringskode1?.beskrivelse ?? 'Ukjent bransje',
    employeeCount: e.antallAnsatte ?? 0,
    municipality: e.forretningsadresse?.kommunenavn ?? '',
  }));
}

function navnToTittel(navn: string): string {
  return navn
    .toLowerCase()
    .split(' ')
    .map((w) =>
      w.length > 2 ? w.charAt(0).toUpperCase() + w.slice(1) : w,
    )
    .join(' ');
}
