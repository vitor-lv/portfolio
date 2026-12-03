import type { IncomingMessage, ServerResponse } from "node:http";
import { checkPassword, grant, readJson, send } from "./_auth.js";

/** POST { area: "cms" | "workspace", password } */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  let body: Record<string, unknown>;
  try {
    body = await readJson(req);
  } catch {
    return send(res, 400, { error: "Invalid request" });
  }

  if (body.area !== "cms" && body.area !== "workspace") return send(res, 400, { error: "Invalid request" });
  const secret = body.area === "cms" ? process.env.CMS_PASSWORD : process.env.WORKSPACE_PASSWORD;
  if (!secret) return send(res, 500, { error: "Not configured" });
  if (!(await checkPassword(body.password, secret))) return send(res, 401, { error: "Wrong password" });

  // O cookie do Workspace autoriza a análise com IA
  if (body.area === "workspace") grant(res, "workspace", "/api/analyze", secret);
  return send(res, 200, { ok: true });
}
