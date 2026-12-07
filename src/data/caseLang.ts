import type { CaseItem } from "./casesStorage";

/** Idioma das páginas de case. Inglês é o padrão; a escolha fica salva no navegador. */
export type CaseLang = "en" | "pt";

const KEY = "lv:case_lang";

export function loadCaseLang(): CaseLang {
  try {
    return localStorage.getItem(KEY) === "pt" ? "pt" : "en";
  } catch {
    return "en";
  }
}

export function saveCaseLang(lang: CaseLang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // sem armazenamento: vale só para esta visita
  }
}

/** Escolhe o texto do idioma */
export const tr = (lang: CaseLang, en: string, pt: string) => (lang === "pt" ? pt : en);

/** O case com título e descrição em português, quando houver tradução */
export function localizeCase(project: CaseItem, lang: CaseLang): CaseItem {
  if (lang !== "pt" || !project.pt) return project;
  const { title, heroTitle, description } = project.pt;
  return {
    ...project,
    title: title ?? project.title,
    heroTitle: heroTitle ?? (title ? undefined : project.heroTitle),
    description: description ?? project.description,
  };
}
