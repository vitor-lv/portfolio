/** Seção protegida de um case. Os valores só chegam ao navegador após a senha. */
export type CaseSection = {
  lead?: string;
  title?: string;
  text?: string[];
  stats?: { value: string; unit: string; label: string }[];
  items?: { tag?: string; title: string; text: string }[];
  /** Tela animada do produto, feita em código (src/components/demos) */
  demo?: "welcome";
};
