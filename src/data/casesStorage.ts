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
  "Business Account Onboarding": "pj-onboarding",
  "Investment Fund Marketplace": "investment-funds-marketplace",
  "Digital Scale": "digital-scale",
  "Beyond Banking": "beyond-banking",
};

/** Cases renomeados no código: atualiza o título em dados já salvos pelo CMS */
const RENAMED: Record<string, string> = {
  "Design System Foundations": "Business Account Onboarding",
  "Investments PJ": "Business Account Onboarding",
  "PJ Onboarding": "Business Account Onboarding",
  "Payments & Pix Improvements": "Investment Fund Marketplace",
  "Investment Funds Marketplace": "Investment Fund Marketplace",
};

/** Textos dos cases antigos que podem ter ficado salvos pelo CMS */
const OLD_DESCRIPTIONS = [
  "Building scalable components and tokens to increase consistency across squads.",
  "Simplifying high-frequency payment journeys with better hierarchy and microinteractions.",
  "Redesigning onboarding flows to improve clarity, conversion and user confidence.",
  "Helping businesses discover their investor profile and put idle cash to work with clarity.",
  "Making it easier for businesses to compare funds by risk, return and liquidity.",
  "Turning personal clients into business clients with a near-seamless account opening.",
  "Turning a newly opened business account into an active one, with one-click setup steps.",
];

/** Capas que já saíram do site e podem ter ficado salvas pelo CMS: dão lugar à capa atual */
const OLD_COVERS = ["/cases/investments-pj.webp", "/cases/investment-funds.webp"];
const isOld = (src?: string) => !src || OLD_COVERS.includes(src);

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
    image: isOld(c.image) ? (base?.image ?? c.image) : c.image,
    heroImage: isOld(c.heroImage) ? base?.heroImage : c.heroImage,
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

/**
 * A ordem dos cases vem do código (CASES): dados salvos pelo CMS num navegador não
 * prendem a ordem antiga. Projetos criados só no CMS vão para o fim, na ordem salva.
 */
function sortByCode(cases: CaseItem[]): CaseItem[] {
  const rank = (c: CaseItem) => {
    const i = CASES.findIndex((d) => c.slug && CASE_SLUGS[d.title] === c.slug);
    return i === -1 ? CASES.length : i;
  };
  return cases.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map(({ c }) => c);
}

/** Cases do código que a lista salva pelo CMS já conhecia (os que ela não tem, foram apagados lá) */
const CMS_KNOWN_KEY = "cases_cms_known";
/** Listas salvas antes de existir CMS_KNOWN_KEY conheciam só estes */
const FIRST_CASES = ["investment-funds-marketplace", "pj-onboarding", "account-opening-experience"];
const codeSlugs = () => CASES.map((c) => CASE_SLUGS[c.title]).filter(Boolean);

function loadKnown(): string[] {
  try {
    const known = JSON.parse(localStorage.getItem(CMS_KNOWN_KEY) ?? "null");
    if (Array.isArray(known)) return known;
  } catch (_) {}
  return FIRST_CASES;
}

export function loadCases(): CaseItem[] {
  try {
    const raw = localStorage.getItem(CMS_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const saved = parsed.map(normalize);
        // Case novo no código entra também na lista salva; um que foi apagado no CMS não volta
        const known = loadKnown();
        const added = CASES.map(normalize).filter(
          (c) => c.slug && !known.includes(c.slug) && !saved.some((s) => s.slug === c.slug)
        );
        return sortByCode([...saved, ...added]);
      }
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
  localStorage.setItem(CMS_KNOWN_KEY, JSON.stringify(codeSlugs()));
}
