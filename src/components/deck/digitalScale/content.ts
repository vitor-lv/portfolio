/*
 * Formato do texto da apresentação Digital Scale.
 * O texto em si fica em private/cases.json ("digital-scale") e só chega pela API depois da senha.
 * Aqui no código ficam só as posições, cores e animações.
 *
 * Texto rico: **negrito**, ==destaque laranja== e \n para quebrar a linha.
 */

type Stat = { value: string; unit?: string; text: string };
type JourneyRow = { label: string; chips: string[] };
type Chapter = { label: string; title: string; sub: string };
type FocusStat = { value: string; text: string };
type Builder = {
  title: string;
  problem: string;
  ambition: string;
  role: string[];
  method: { text: string; bullet?: boolean }[];
  okrs: string[];
  tiers: string[];
};

export type DeckText = {
  /** Primeiro slide: emojis que orbitam a foto, na ordem das posições do Figma */
  /** stories: título e texto curto de cada emoji (mesma ordem), no card que abre ao clicar */
  about: { title: string; emojis: string[]; companies: string; stories?: { title: string; text: string }[] };
  cover: { title: string; subtitle: string; lead: string; brand: string };
  problem: { title: string; intro: string; cards: { title: string; body: string; chips: string[] }[] };
  role: { title: string; statement: string; method: { title: string; text: string[] }; framework: { title: string; text: string } };
  journey: {
    title: string;
    before: {
      headline: string[];
      principles: { label: string; text: string }[];
      overview: string;
      rows: JourneyRow[];
      stats: Stat[];
    };
    after: { headline: string[]; overview: string; rows: JourneyRow[]; statsLabel: string; stats: Stat[] };
  };
  process: {
    title: string;
    intro: string;
    insight: { label: string; text: string };
    data: { label: string; value: string; text: string };
    gaps: { label: string; value: string; text: string };
    column: { value: string; plus?: boolean; text: string }[];
    people: { value: string; text: string; label: string };
    workshops: { value: string; text: string; label: string };
  };
  chapters: { obstacle: Chapter; access: Chapter; pix: Chapter; builder: Chapter };
  focus: {
    obstacle: { value: string; unit: string; text: string; pill: string; stats: FocusStat[] };
    access: { value: string; unit: string; text: string; stats: FocusStat[] };
    pix: { value: string; text: string; notes: string[] };
  };
  builder: {
    problemLabel: string;
    steps: string[];
    flag: string;
    ambition: string;
    role: string;
    method: string;
    okrs: string;
    tiers: string;
    human: Builder;
    digital: Builder;
  };
  design: { title: string; items: string[] };
  screens: { label: string };
  prototype: { title: string; text: string; chips: string[]; hint: string };
  research: {
    title: string;
    intro: string;
    main: { value: string; outOf: string; text: string; label: string };
    cards: { label?: string; value: string; unit?: string; text: string }[];
    quote: string;
  };
  learning: { title: string; blocks: { h?: string; p?: string }[] };
  thanks: string;
};

/** Confere o formato antes de montar: um JSON incompleto não derruba a página inteira */
export function isDeckText(value: unknown): value is DeckText {
  const v = value as Partial<DeckText> | null;
  return !!v && typeof v === "object" && !!v.about && !!v.cover && !!v.problem && !!v.journey && !!v.focus && !!v.builder && !!v.research;
}
