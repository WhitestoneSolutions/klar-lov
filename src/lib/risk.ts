export type IndustryGroupId = 'bygg' | 'servering' | 'butikk' | 'kontor';

export interface IndustryGroup {
  id: IndustryGroupId;
  label: string;
  keywords: string[];
}

export const INDUSTRY_GROUPS: IndustryGroup[] = [
  {
    id: 'bygg',
    label: 'Bygg & Håndverk',
    keywords: [
      'bygg', 'anlegg', 'tømrer', 'murer', 'snekker', 'håndverk', 'renovasjon',
      'elektro', 'rørlegger', 'maling', 'tak', 'vei', 'entreprenør',
      'installasjon', 'restaurering', 'montasje',
    ],
  },
  {
    id: 'servering',
    label: 'Servering & Mat',
    keywords: [
      'restaurant', 'kafé', 'cafe', 'servering', 'mat', 'bar', 'pub', 'catering',
      'bakeri', 'kjøkken', 'hotell', 'pizzeria', 'sushi', 'næringsmiddel',
      'dagligvare', 'kant', 'takeaway', 'gatekjøkken', 'skjenking',
    ],
  },
  {
    id: 'butikk',
    label: 'Butikk & Handel',
    keywords: [
      'butikk', 'handel', 'salg', 'engros', 'detalj', 'distribusjon',
      'lager', 'varehus', 'bil', 'bensin', 'apotek', 'blomster', 'frukt',
      'kjøretøy',
    ],
  },
  {
    id: 'kontor',
    label: 'Kontor & Tjenester',
    keywords: [
      'kontor', 'tjeneste', 'konsulent', 'it', 'data', 'regnskap', 'juridisk',
      'advokat', 'eiendom', 'forvaltning', 'design', 'markedsføring', 'reklame',
      'administrasjon', 'helse', 'omsorg', 'opplæring', 'undervisning', 'barn',
      'velferd', 'utvikling', 'databehandling', 'bemanning',
    ],
  },
];

export function detectIndustryGroup(industryText: string): IndustryGroupId {
  const text = industryText.toLowerCase();
  for (const group of INDUSTRY_GROUPS) {
    if (group.keywords.some((k) => text.includes(k))) return group.id;
  }
  return 'kontor';
}

export interface RiskItem {
  hazard: string;
  who: string;
  probability: string;
  consequence: string;
  risk: 'lav' | 'middels' | 'høy';
  actions: string[];
}

export interface RiskTemplate {
  intro: string;
  areas: string[];
  items: RiskItem[];
}

export const RISK_TEMPLATES: Record<IndustryGroupId, RiskTemplate> = {
  bygg: {
    intro:
      'Risikovurderingen omfatter byggeplass, verksted og transport. Arbeidet utføres ofte fysisk, i høyden og med maskiner. Risikoen styres med krav om opplæring, verneutstyr og daglig kontroll før arbeidet påbegynnes.',
    areas: [
      'Byggeplass og arbeid i høyden',
      'Maskiner, verktøy og løfteutstyr',
      'Transport og trafikk',
      'Helse og psykososialt miljø',
    ],
    items: [
      {
        hazard: 'Fall fra stige, stillas eller tak',
        who: 'Alle ansatte',
        probability: 'Middels',
        consequence: 'Alvorlig',
        risk: 'høy',
        actions: [
          'Opplæring i arbeid i høyden før oppgaven påbegynnes',
          'Daglig kontroll av stiger og stillas før bruk',
          'Sikring med rekkverk eller fallsele ved arbeid over 1,8 meter',
        ],
      },
      {
        hazard: 'Tunge løft og muskel-skjelettplager',
        who: 'Fagarbeidere, lærlinger',
        probability: 'Høy',
        consequence: 'Moderat',
        risk: 'høy',
        actions: [
          'Planlegge løft under 25 kg og bruke løfteutstyr',
          'Rotere tunge arbeidsoppgaver mellom ansatte',
          'Årlig ergonomiopplæring for alle fagarbeidere',
        ],
      },
      {
        hazard: 'Støy og skader fra maskiner og verktøy',
        who: 'Maskinførere, håndverkere',
        probability: 'Middels',
        consequence: 'Moderat',
        risk: 'middels',
        actions: [
          'Hørselvern obligatorisk ved bruk av støyende maskiner',
          'Årlig service av maskiner og sikkerhetsutstyr',
          'Skjerming av støyende arbeidsoperasjoner',
        ],
      },
      {
        hazard: 'Feil bruk av personlig verneutstyr',
        who: 'Alle ansatte',
        probability: 'Lav',
        consequence: 'Alvorlig',
        risk: 'middels',
        actions: [
          'Daglig kontroll av verneutstyr i oppstartsmøte',
          'Arbeidsgiver leverer godtatt verneutstyr gratis',
          'Hver ansatte signerer på mottatt verneutstyr',
        ],
      },
    ],
  },
  servering: {
    intro:
      'Risikovurderingen omfatter kjøkken, lager og serveringsareal. Arbeidet utføres ofte under tidspress, med varmt utstyr og våte gulv. Risikoen styres med rutiner for renhold, opplæring og bemanning.',
    areas: [
      'Kjøkken og varmt utstyr',
      'Lager og varehåndtering',
      'Serveringsareal og bar',
      'Helse og psykososialt miljø',
    ],
    items: [
      {
        hazard: 'Brannskader fra komfyr, fritøs og ovn',
        who: 'Kjøkkenpersonale, lærlinger',
        probability: 'Middels',
        consequence: 'Alvorlig',
        risk: 'høy',
        actions: [
          'Opplæring i sikker håndtering av fritøs og varm olje',
          'Brannslukker og brannteppe synlig og innen dato',
          'Rutine for å aldri la varmt utstyr stå uten tilsyn',
        ],
      },
      {
        hazard: 'Kutt fra kniver, mandoliner og skjæremaskin',
        who: 'Kjøkkenpersonale',
        probability: 'Høy',
        consequence: 'Moderat',
        risk: 'høy',
        actions: [
          'Opplæring i knivhåndtering og vedlikehold',
          'Sikkerhetskniver og skjærebrett i god stand',
          'Rutine for rengjøring av skjæremaskin (støpsel trekkes ut først)',
        ],
      },
      {
        hazard: 'Fall på glatte og våte gulv',
        who: 'Alle ansatte',
        probability: 'Middels',
        consequence: 'Moderat',
        risk: 'middels',
        actions: [
          'Skli-matter ved oppvaskmaskin og fritøs',
          'Rutine for umiddelbar tørking av søl',
          'Fottøy med godt grep kreves på kjøkkenet',
        ],
      },
      {
        hazard: 'Tidspress, belastning og psykososialt miljø',
        who: 'Serveringspersonale',
        probability: 'Høy',
        consequence: 'Moderat',
        risk: 'middels',
        actions: [
          'Forsvarlig bemanning i travle perioder',
          'Tett oppfølging av unge arbeidstakere og lærlinger',
          'Null-toleranse for trusler og trakassering fra gjester',
        ],
      },
    ],
  },
  butikk: {
    intro:
      'Risikovurderingen omfatter butikkareal, lager og varemottak. Arbeidet består mye av varehåndtering, kundekontakt og drift. Risikoen styres med vareopplæring, løfterutiner og beredskap.',
    areas: [
      'Lager og varemottak',
      'Butikkareal og kasse',
      'Trusler og røveri',
      'Helse og psykososialt miljø',
    ],
    items: [
      {
        hazard: 'Tunge løft ved varehåndtering',
        who: 'Lager- og butikkansatte',
        probability: 'Høy',
        consequence: 'Moderat',
        risk: 'høy',
        actions: [
          'Tralle og løftehjelp til tung vare',
          'Opplæring i riktig løfteteknikk',
          'Tunge varer lagres mellom kne- og skulderhøyde',
        ],
      },
      {
        hazard: 'Fall og kollisjon på lager og butikkareal',
        who: 'Alle ansatte',
        probability: 'Middels',
        consequence: 'Moderat',
        risk: 'middels',
        actions: [
          'Gangveier og nødutganger holdt frie til enhver tid',
          'God belysning i alle arbeidsarealer',
          'Rutine for opprydding under og etter varepåfylling',
        ],
      },
      {
        hazard: 'Trusler, vold eller røveri fra kunder',
        who: 'Kasseansatte, butikksjefer',
        probability: 'Lav',
        consequence: 'Alvorlig',
        risk: 'middels',
        actions: [
          'Rutine for kundekonflikter og bruk av alarm',
          'Beredskapsplan og oppfølging etter hendelser',
          'Kameraovervåkning skiltet i henhold til lovverket',
        ],
      },
      {
        hazard: 'Ensom arbeid ved åpning og stenging',
        who: 'Butikksjef, kveldsansatte',
        probability: 'Middels',
        consequence: 'Moderat',
        risk: 'middels',
        actions: [
          'To personer ved åpning og lukking av butikken',
          'Regelmessig medarbeidersamtale om arbeidsmiljø',
          'Vernelinje/Klart Varsel kjent for alle ansatte',
        ],
      },
    ],
  },
  kontor: {
    intro:
      'Risikovurderingen omfatter kontorareal, hjemmekontor og møtevirksomhet. Arbeidet er fysisk lett, men gir belastninger ved stillesitting og skjermarbeid. Risikoen styres med ergonomi, pauser og godt arbeidsmiljø.',
    areas: [
      'Kontorplass og skjermarbeid',
      'Møter, reiser og hjemmekontor',
      'Elektrisk utstyr',
      'Helse og psykososialt miljø',
    ],
    items: [
      {
        hazard: 'Muskel-skjelettplager fra stillesitting og skjermarbeid',
        who: 'Alle ansatte',
        probability: 'Høy',
        consequence: 'Moderat',
        risk: 'middels',
        actions: [
          'Ergonomisk tilrettelagt arbeidsplass (stol, bord, skjermhøyde)',
          'Rutine for pauser og bevegelse i arbeidsdagen',
          'Briller til skjermarbeid dekkes av arbeidsgiver ved behov',
        ],
      },
      {
        hazard: 'Belysning, luft og inneklima på kontoret',
        who: 'Alle ansatte',
        probability: 'Lav',
        consequence: 'Moderat',
        risk: 'lav',
        actions: [
          'Årlig kontroll av ventilasjon og luftkvalitet',
          'Rutine for å melde inn inneklima-avvik',
          'Vernerunden inkluderer inneklima',
        ],
      },
      {
        hazard: 'Trusler og utrygghet ved mottak og kundemøter',
        who: 'Resepsjon, rådgivere',
        probability: 'Lav',
        consequence: 'Moderat',
        risk: 'lav',
        actions: [
          'Rutine for håndtering av vanskelige kundemøter',
          'Beredskapsplan for volds- og trusselsituasjoner',
          'Rutine for å melde fra om bekymringsfulle hendelser',
        ],
      },
      {
        hazard: 'Arbeidsmengde og psykososialt miljø',
        who: 'Alle ansatte',
        probability: 'Middels',
        consequence: 'Moderat',
        risk: 'middels',
        actions: [
          'Regelmessige medarbeidersamtaler og oppfølging',
          'Rutine for håndtering av høy arbeidsbelastning',
          'Vernerunden inkluderer psykososialt miljø',
        ],
      },
    ],
  },
};

export const NO_CHEMICALS_STATEMENT =
  'Virksomheten opplyser at man ikke bruker farlige kjemikalier i driften. Eventuell bruk av alminnelig husholdningssåpe og vanlige rengjøringsmidler til eget bruk regnes ikke som farlige kjemikalier etter kjemikalieregelverket. Stoffkartotek med sikkerhetsdatablader er derfor ikke påkrevd, og virksomheten er registrert med fritak i Klar Lov.';
