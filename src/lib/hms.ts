import type { Company } from './brreg';

export interface ReportSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export function buildReportSections(company: Company): ReportSection[] {
  const has5Plus = (company.employeeCount ?? 0) >= 5;
  return [
    {
      heading: '1. Virksomheten',
      paragraphs: [
        `${company.name} (org.nr ${company.orgnr})${company.municipality ? `, ${company.municipality}` : ''} driver virksomhet innen ${company.industry.toLowerCase()}. Bedriften har ${company.employeeCount ?? 0} ansatte og omfattes av internkontrollforskriften.`,
      ],
    },
    {
      heading: '2. Formål',
      paragraphs: [
        'Denne håndboken beskriver hvordan virksomheten systematisk sikrer at arbeidet utføres i samsvar med krav i arbeidsmiljøloven og internkontrollforskriften. Målet er et trygt og godt arbeidsmiljø for alle ansatte.',
      ],
    },
    {
      heading: '3. Ansvar og roller',
      paragraphs: [
        'Daglig leder har det overordnede ansvaret for HMS-arbeidet og for at denne håndboken følges opp. Alle ansatte plikter å delta i vernerunder og melde fra om avvik og farlige situasjoner.',
      ],
    },
    {
      heading: '4. Årlig vernerunde',
      paragraphs: [
        'Virksomheten gjennomfører minst én dokumentert vernerunde per år. Vernerunden dekker arbeidsplassen, utstyr, verneutstyr, rømningsveier, førstehjelpsutstyr og det psykososiale arbeidsmiljøet. Funn og tiltak registreres i den digitale vernerunden.',
      ],
    },
    {
      heading: has5Plus
        ? '5. Varslingsrutine (arbeidsmiljøloven § 2 A-6)'
        : '5. Varslingsrutine',
      paragraphs: has5Plus
        ? [
            `Ettersom ${company.name} har 5 eller flere ansatte, er virksomheten lovpålagt å ha en skriftlig varslingsrutine og en trygg varslingskanal. Kanalen klartvarsel.no/${slug(company.name)} lar ansatte melde kritikkverdige forhold 100 % anonymt.`,
            'Alle varsler behandles konfidensielt av mottaker (daglig leder eller verneombud). Varsleren mottar en engangskode for anonym oppfølging. Det er forbudt å gjengjelde på en varsling (arbeidsmiljøloven kap. 2 A).',
          ]
        : [
            'Virksomheten oppfordrer ansatte til å melde fra om kritikkverdige forhold til daglig leder eller verneombud. Varsler behandles konfidensielt, og det er forbudt å gjengjelde på en varsling.',
          ],
      bullets: has5Plus
        ? [
            'Varsel sendes via klartvarsel.no eller QR-koden på plakaten',
            'Varsleren velger 100 % anonym oppfølging eller oppgir navn',
            'Mottaker bekrefter mottak og behandler saken konfidensielt',
            'Engangskode gir varsleren mulighet til å følge opp saken',
          ]
        : undefined,
    },
    {
      heading: '6. Ved tilsyn fra Arbeidstilsynet',
      paragraphs: [
        'Denne håndboken, vernerunden og varslingsrutinen fremvises ved tilsyn. Dokumenter og utfylte sjekklister er signert digitalt og arkivert i Klar Lov.',
      ],
    },
  ];
}

export function todayNorwegian(): string {
  return new Date().toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function slug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9æøå ]/gi, '')
    .trim()
    .replace(/\s+/g, '-');
}

export const CHECKLIST_TEMPLATE = [
  {
    title: 'Rømningsveier og brannvern',
    description:
      'Rømningsveier er merket og fri. Brannslukkere og røykvarslere er kontrollert og innen dato.',
  },
  {
    title: 'Førstehjelpsutstyr',
    description:
      'Førstehjelpsbeis er komplett og innen utløpsdato. Nødkontakter og rutiner er synlige.',
  },
  {
    title: 'Verneutstyr og stiger',
    description:
      'Personlig verneutstyr er tilgjengelig og i god stand. Stiger og rekkverk er kontrollert.',
  },
  {
    title: 'Arbeidsplass og lys',
    description:
      'Arbeidsstasjoner er ergonomisk tilrettelagt. Lys, luftkvalitet og temperatur er forsvarlig.',
  },
  {
    title: 'Psykossosialt miljø',
    description:
      'Arbeidsmengde og bemanning er forsvarlig. Det er kjent hvordan mobning og trakassering håndteres.',
  },
  {
    title: 'Avvik og varsling',
    description:
      'Alle ansatte kjenner varslingsrutinen og har tilgang til Klart Varsel-koden på pauserommet.',
  },
];
