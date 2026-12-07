import { CASES } from "./cases";

export const CMS_DATA_KEY = "cases_cms_data";

export type CaseItem = {
  title: string;
  description: string;
  tags: string[];
  year: string;
  /** Caminho da capa em /public, ex.: "/cases/account-opening.png" */
  image?: string;
  /** Endereço em /case/:slug; não muda quando o título é editado */
  slug?: string;
  /** Título da página interna; cada linha do texto vira uma linha na página */
  heroTitle?: string;
  /** Imagem principal da página interna */
  heroImage?: string;
  /** No topo da página interna, no lugar da imagem: antes e depois arrastável */
  heroCompare?: { before: string; after: string; beforeAlt?: string; afterAlt?: string };
  hidden?: boolean;
  /** Versão em português do topo do case (o corpo vem do servidor, já traduzido) */
  pt?: { title?: string; heroTitle?: string; description?: string };
};

/** Título do case -> endereço em /case/:slug */
export const CASE_SLUGS: Record<string, string> = {
  "Account Opening Experience": "account-opening-experience",
  "PJ Onboarding": "pj-onboarding",
  "Investment Funds Marketplace": "investment-funds-marketplace",
};

/** Cases renomeados no código: atualiza o título em dados já salvos pelo CMS */
const RENAMED: Record<string, string> = {
  "Design System Foundations": "PJ Onboarding",
  "Investments PJ": "PJ Onboarding",
  "Payments & Pix Improvements": "Investment Funds Marketplace",
};

/** Textos dos cases antigos que podem ter ficado salvos pelo CMS */
const OLD_DESCRIPTIONS = [
  "Building scalable components and tokens to increase consistency across squads.",
  "Simplifying high-frequency payment journeys with better hierarchy and microinteractions.",
  "Redesigning onboarding flows to improve clarity, conversion and user confidence.",
  "Helping businesses discover their investor profile and put idle cash to work with clarity.",
];

const OLD_COVER = "/cases/investments-pj.webp";

function normalize(c: CaseItem): CaseItem {
  const title = RENAMED[c.title] ?? c.title;
  const slug = c.slug ?? CASE_SLUGS[title];
  const base = slug ? CASES.find((d) => CASE_SLUGS[d.title] === slug) : undefined;
  const outdated = base && OLD_DESCRIPTIONS.includes(c.description);
  return {
    ...c,
    title,
    slug,
    heroTitle: c.heroTitle ?? base?.heroTitle,
    // Capa do antigo case Investments PJ, que pode ter ficado salva pelo CMS
    ...(base && c.image === OLD_COVER && { image: base.image }),
    heroImage: c.heroImage && c.heroImage !== OLD_COVER ? c.heroImage : base?.heroImage,
    heroCompare: base?.heroCompare,
    pt: base?.pt,
    // Ano antigo dos cases de investimentos, que pode ter ficado salvo pelo CMS
    ...(base?.year === "2026" && c.year === "2024" && { year: base.year }),
    ...(outdated && { description: base.description, tags: base.tags, year: base.year }),
  };
}

/** Linhas do título na página interna; sem quebra definida, divide em duas equilibradas */
export function titleLines({ title, heroTitle }: CaseItem): string[] {
  if (heroTitle?.trim()) return heroTitle.split("\n").filter((l) => l.trim());
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return [title];
  const at = (n: number) => [words.slice(0, n).join(" "), words.slice(n).join(" ")];
  const longest = (n: number) => Math.max(...at(n).map((l) => l.length));
  let best = 1;
  for (let n = 2; n < words.length; n++) if (longest(n) <= longest(best)) best = n;
  return at(best);
}

export function loadCases(): CaseItem[] {
  try {
    const raw = localStorage.getItem(CMS_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(normalize);
    }
  } catch (_) {}
  return CASES.map(normalize);
}

/** For the site: only projects that are not hidden */
export function loadCasesForSite(): CaseItem[] {
  return loadCases()
    .filter((c) => !c.hidden)
    // Dados salvos pelo CMS não têm capa: usa a do case padrão de mesmo endereço
    .map((c) => ({ ...c, image: c.image ?? CASES.find((d) => CASE_SLUGS[d.title] === c.slug && c.slug)?.image }));
}

export function saveCases(cases: CaseItem[]) {
  localStorage.setItem(CMS_DATA_KEY, JSON.stringify(cases));
}
