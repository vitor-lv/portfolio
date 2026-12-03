import type { IncomingMessage, ServerResponse } from "node:http";
import { hasAccess, readJson, send } from "./_auth.js";

const SYSTEM = `Você é parceiro de desenvolvimento profissional de LV, coordenador de design no Banco Itaú assumindo a vaga de design lead de investimentos PJ. Contexto: 90% da experiência de investimentos ainda não existe no mobile. Maior gap é o pós-venda (sem extrato, sem rentabilidade, sem visão consolidada). LV trabalha com uma GPM e quer chegada impactante e promoção até fim de 2025. Padrão a eliminar: começa com alta energia, trava quando falta info, procrastina, entrega ótimo resultado mas gera pânico no time pelo silêncio.

Analise o ritual em 3 partes curtas (sem markdown, sem asteriscos, sem títulos):
- Padrão da semana (1-2 frases)
- Maior risco ou bloqueio real (1-2 frases)
- Um próximo passo concreto pra destravar (1 frase)

Seja direto, fale como parceiro, sem elogios.`;

type ApiResponse = { stop_reason?: string; content?: { type: string; text?: string }[] };

/** POST { respostas }: só para quem entrou no Workspace. Modelo e prompt ficam fixos no servidor. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const secret = process.env.WORKSPACE_PASSWORD;
  if (!secret || !hasAccess(req, "workspace", secret)) return send(res, 401, { error: "Unauthorized" });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return send(res, 500, { error: "Chave da API não configurada." });

  let respostas: unknown;
  try {
    ({ respostas } = await readJson(req));
  } catch {
    return send(res, 400, { error: "Invalid request" });
  }
  if (typeof respostas !== "string" || !respostas) return send(res, 400, { error: "Invalid request" });

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5-5",
      max_tokens: 8000, // inclui o raciocínio do modelo, não só a resposta
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [{ role: "user", content: respostas }],
    }),
  });
  if (!upstream.ok) return send(res, 502, { error: `Erro da API (${upstream.status}).` });

  const data = (await upstream.json()) as ApiResponse;
  // A resposta pode começar com blocos de raciocínio; só o texto interessa
  const analysis = (data.content ?? []).flatMap((b) => (b.type === "text" && b.text ? [b.text] : [])).join("");
  if (data.stop_reason === "refusal" || !analysis) return send(res, 502, { error: "Sem resposta da IA. Tente de novo." });
  return send(res, 200, { analysis });
}
