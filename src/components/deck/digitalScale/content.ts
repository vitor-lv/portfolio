/*
 * Formato do texto da apresentação Digital Scale.
 * O texto em si fica em private/cases.json ("digital-scale") e só chega pela API depois da senha.
 * Aqui no código ficam só as posições, cores e animações.
 *
 * Texto rico: **negrito** e \n para quebrar a linha.
 */

type Stat = { value: string; unit?: string; text: string };
type LabeledStat = Stat & { label: string };
type JourneyRow = { label: string; chips: string[] };
type ProtoText = { title: string; text: string; chips: string[] };
type TextBlock = { title: string; text: string[] };
type Builder = {
  title: string;
  lead: string;
  ambition: string;
  role: string[];
  method: { text: string; bullet?: boolean }[];
  /** Card da direita: OKRs e tiers (gerente) ou roadmap (digital) */
  okrs?: string[];
  tiers?: string[];
  roadmap?: { label: string; text: string }[];
};

export type DeckText = {
  /** Primeiro slide: emojis que orbitam a foto, na ordem das posições do Figma */
  /** stories: título e texto curto de cada emoji (mesma ordem), no card que abre ao clicar */
  about: { title: string; emojis: string[]; companies: string; stories?: { title: string; text: string }[] };
  cover: { title: string; subtitle: string; lead: string };
  /** Gráfico de barras: em cada grupo, presencial e depois digital; value em % */
  paradox: { title: string; headline: string; legend: string[]; groups: { label: string; bars: { label: string; value: string }[] }[] };
  role: { title: string; statement: string; led: TextBlock; designed: TextBlock; team: TextBlock };
  investigation: {
    title: string;
    headline: string[];
    sub: string;
    cards: { label: string; text: string }[];
    overview: string;
    rows: JourneyRow[];
    stats: Stat[];
  };
  breaks: {
    title: string;
    intro: string;
    story: { label: string; text: string };
    time: LabeledStat;
    gaps: LabeledStat;
    column: Stat[];
    access: LabeledStat;
    rework: LabeledStat;
  };
  builder: {
    steps: string[];
    flag: string;
    ambition: string;
    role: string;
    method: string;
    okrs: string;
    tiers: string;
    roadmap: string;
    human: Builder;
    digital: Builder;
  };
  design: { title: string; items: string[] };
  screens: { label: string };
  /** onboarding e missions: o que troca quando o protótipo chega nesses momentos */
  prototype: ProtoText & { hint: string; onboarding?: ProtoText; missions?: ProtoText };
  research: {
    title: string;
    intro: string;
    main: { value: string; outOf: string; text: string; label: string };
    cards: { label?: string; value: string; unit?: string; text: string }[];
    quote: string;
  };
  /** items: na ordem das posições em slidesSolution.tsx */
  delivery: { title: string; headline: string; text: string; phases: string[]; items: string[] };
  result: { title: string; headline: string[]; overview: string; rows: JourneyRow[]; statsLabel: string; stats: Stat[] };
  learning: { title: string; heading: string; blocks: { h: string; p: string }[] };
  thanks: string;
};

const SECTIONS: (keyof DeckText)[] = [
  "about", "cover", "paradox", "role", "investigation", "breaks", "builder", "design",
  "screens", "prototype", "research", "delivery", "result", "learning", "thanks",
];

/** Confere o formato antes de montar: um JSON incompleto não derruba a página inteira */
export function isDeckText(value: unknown): value is DeckText {
  const v = value as Partial<DeckText> | null;
  return !!v && typeof v === "object" && SECTIONS.every((k) => !!v[k]);
}
