/*
 * Formato do texto da apresentação Beyond Banking.
 * Como no Digital Scale, o texto fica em private/cases.json ("beyond-banking") e só chega pela API depois da senha.
 */

type Item = { title: string; text: string };
type Head = { title: string; lead: string };

export type BeyondText = {
  cover: { title: string; subtitle: string; brand: string };
  provocation: { pieces: string[]; line: string };
  bet: Head & { turns: { from: string; to: string; text: string }[] };
  /** Só os títulos aparecem, na trilha do protótipo (ordem de JUMPS em Prototype.tsx) */
  moments: Head & { items: Item[] };
  anticipate: Head & { items: Item[] };
  enchant: Head & { items: Item[] };
  care: Head & { items: Item[] };
  value: Head & { columns: { title: string; items: Item[] }[] };
  thanks: string;
};

const SECTIONS: (keyof BeyondText)[] = [
  "cover", "provocation", "bet", "moments", "anticipate", "enchant", "care", "value", "thanks",
];

/** Confere o formato antes de montar: um JSON incompleto não derruba a página inteira */
export function isBeyondText(value: unknown): value is BeyondText {
  const v = value as Partial<BeyondText> | null;
  return !!v && typeof v === "object" && SECTIONS.every((k) => !!v[k]);
}
