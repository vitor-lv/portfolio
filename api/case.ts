import type { IncomingMessage, ServerResponse } from "node:http";
import { checkPassword, grant, hasAccess, readJson, send } from "./_auth.js";
import type { CaseSection } from "../src/data/caseContent.js";

// A senha e o conteúdo dos cases só existem no servidor: nada disso vai para o bundle nem para o git.
const SLUGS = ["account-opening-experience", "pj-onboarding", "investment-funds-marketplace"];
const PLACEHOLDER: CaseSection[] = [{ text: ["Full case study coming soon."] }];

const PLACEHOLDER_PT: CaseSection[] = [{ text: ["Case completo em breve."] }];

/**
 * O conteúdo real vem de CASES_CONTENT (JSON), para não ficar no repositório.
 * Formato: { "<slug>": [seções em inglês], "pt": { "<slug>": [seções em português] } }.
 * Sem tradução, o português cai no inglês.
 */
function loadContent(slug: string, lang: string): CaseSection[] | null {
  if (!SLUGS.includes(slug)) return null;
  try {
    const all = JSON.parse(process.env.CASES_CONTENT || "{}") as Record<string, CaseSection[]> & {
      pt?: Record<string, CaseSection[]>;
    };
    if (lang === "pt") return all.pt?.[slug] ?? all[slug] ?? PLACEHOLDER_PT;
    return all[slug] ?? PLACEHOLDER;
  } catch {
    return PLACEHOLDER;
  }
}

/** GET ?slug= devolve o conteúdo; POST ?slug= { password } libera todos os cases. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const secret = process.env.CASES_PASSWORD;
  if (!secret) return send(res, 500, { error: "Not configured" });

  const params = new URL(req.url ?? "/", "http://x").searchParams;
  const slug = params.get("slug") ?? "";
  const content = loadContent(slug, params.get("lang") ?? "en");

  if (req.method === "POST") {
    let password: unknown;
    try {
      ({ password } = await readJson(req));
    } catch {
      return send(res, 400, { error: "Invalid request" });
    }
    if (!(await checkPassword(password, secret))) return send(res, 401, { error: "Wrong password." });
    grant(res, "cases", "/api/case", secret);
  } else if (req.method !== "GET") {
    return send(res, 405, { error: "Method not allowed" });
  } else if (!hasAccess(req, "cases", secret)) {
    return send(res, 401, { error: "Password required" });
  }

  if (!content) return send(res, 404, { error: "Not found" });
  return send(res, 200, { content });
}
