/** Seção protegida de um case. Os valores só chegam ao navegador após a senha. */
export type CaseSection = {
  /** Etiqueta pequena acima do título, ex.: "01 · The problem" */
  eyebrow?: string;
  lead?: string;
  title?: string;
  text?: string[];
  /** Ficha técnica em linha: papel, escopo, status... */
  facts?: { label: string; value: string }[];
  stats?: { value: string; unit: string; label: string }[];
  /** Lista curta, uma ideia por linha */
  bullets?: string[];
  /** Parágrafos depois da lista, para fechar a seção */
  textAfter?: string[];
  /** Citação em destaque */
  quote?: { text: string; source?: string };
  items?: { tag?: string; title: string; text: string }[];
  /** Como mostrar os items: cards (padrão), números grandes, linhas editoriais ou equipe */
  layout?: "cards" | "numbered" | "rows" | "team";
  /** Etiquetas em linha, ex.: métricas que serão acompanhadas */
  chips?: string[];
  /** Imagem na largura toda (caminho em /public) */
  image?: { src: string; alt: string; caption?: string };
  /** Protótipo interativo dentro do case */
  demo?: "compare-funds" | "security-kit" | "mission-done" | "account-opening";
  /** Antes e depois com divisória arrastável (caminhos em /public) */
  compare?: { before: string; after: string; beforeAlt?: string; afterAlt?: string };
};
