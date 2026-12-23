import type { IncomingMessage, ServerResponse } from "node:http";
import { checkPassword, grant, hasAccess, readJson, send } from "./_auth.js";
import type { CaseSection } from "../src/data/caseContent.js";

// A senha e o conteúdo dos cases só existem no servidor: nada disso vai para o bundle nem para o git.
const SLUGS = ["account-opening-experience", "pj-onboarding", "investment-funds-marketplace", "digital-scale", "beyond-banking"];
const PLACEHOLDER: CaseSection[] = [{ text: ["Full case study coming soon."] }];

const PLACEHOLDER_PT: CaseSection[] = [{ text: ["Case completo em breve."] }];

/**
 * O conteúdo real vem de CASES_CONTENT (JSON), para não ficar no repositório.
 * Formato: { "<slug>": [seções em inglês], "pt": { "<slug>": [seções em português] } }.
 * Sem tradução, o português cai no inglês.
 */
// Cases em formato de apresentação guardam um objeto com o texto dos slides, não uma lista de seções
function loadContent(slug: string, lang: string): CaseSection[] | object | null {
  if (!SLUGS.includes(slug)) return null;
  try {
    const all = JSON.parse(process.env.CASES_CONTENT || "{}") as Record<string, CaseSection[] | object> & {
      pt?: Record<string, CaseSection[] | object>;
    };
    if (lang === "pt") return all.pt?.[slug] ?? all[slug] ?? PLACEHOLDER_PT;
    return all[slug] ?? PLACEHOLDER;
  } catch {
    return PLACEHOLDER;
  }
}

/** Apresentações: senha e cookie próprios, que não abrem os outros cases. As duas usam a mesma senha */
const OWN_PASSWORD: Record<string, { env: string; area: string }> = {
  "digital-scale": { env: "DIGITAL_SCALE_PASSWORD", area: "deck" },
  "beyond-banking": { env: "DIGITAL_SCALE_PASSWORD", area: "deck" },
};

/** GET ?slug= devolve o conteúdo; POST ?slug= { password } libera os cases daquela senha. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const params = new URL(req.url ?? "/", "http://x").searchParams;
  const slug = params.get("slug") ?? "";
  const own = OWN_PASSWORD[slug];
  const area = own?.area ?? "cases";
  const secret = process.env[own?.env ?? "CASES_PASSWORD"];
  if (!secret) return send(res, 500, { error: "Not configured" });
  const content = loadContent(slug, params.get("lang") ?? "en");

  if (req.method === "POST") {
    let password: unknown;
    try {
      ({ password } = await readJson(req));
    } catch {
      return send(res, 400, { error: "Invalid request" });
    }
    if (!(await checkPassword(password, secret))) return send(res, 401, { error: "Wrong password." });
    grant(res, area, "/api/case", secret);
  } else if (req.method !== "GET") {
    return send(res, 405, { error: "Method not allowed" });
  } else if (!hasAccess(req, area, secret)) {
    return send(res, 401, { error: "Password required" });
  }

  if (!content) return send(res, 404, { error: "Not found" });
  return send(res, 200, { content });
}
