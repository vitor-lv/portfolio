import type { IncomingMessage, ServerResponse } from "node:http";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// A senha e o conteúdo dos cases só existem no servidor: nada daqui vai para o bundle do site.
const COOKIE = "lv_cases";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

const PLACEHOLDER = [
  "Project content and case study details can be added here. You can expand this section with images, process, and outcomes.",
];

const CONTENT: Record<string, string[]> = {
  "account-opening-experience": PLACEHOLDER,
  "investments-pj": PLACEHOLDER,
  "investment-funds-marketplace": PLACEHOLDER,
};

const sha = (v: string) => new Uint8Array(createHash("sha256").update(v).digest());
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));
const sign = (exp: string, secret: string) =>
  createHmac("sha256", secret).update(`cases:${exp}`).digest("hex");

function hasAccess(req: IncomingMessage, secret: string) {
  const raw = (req.headers.cookie ?? "")
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`));
  const [exp, sig] = (raw?.slice(COOKIE.length + 1) ?? "").split(".");
  if (!exp || !sig || !same(sig, sign(exp, secret))) return false;
  return Number(exp) > Date.now() / 1000;
}

async function readPassword(req: IncomingMessage & { body?: unknown }): Promise<string> {
  let body: unknown = req.body; // a Vercel já entrega o JSON lido
  if (body === undefined) {
    let text = "";
    for await (const chunk of req) {
      text += chunk;
      if (text.length > 10_000) return "";
    }
    body = JSON.parse(text);
  }
  const password = (body as { password?: unknown } | null)?.password;
  return typeof password === "string" ? password : "";
}

function send(res: ServerResponse, status: number, data: object) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store");
  res.end(JSON.stringify(data));
}

/** GET ?slug= devolve o conteúdo; POST ?slug= { password } libera todos os cases. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const secret = process.env.CASES_PASSWORD;
  if (!secret) return send(res, 500, { error: "Not configured" });

  const slug = new URL(req.url ?? "/", "http://x").searchParams.get("slug") ?? "";
  const content = Object.hasOwn(CONTENT, slug) ? CONTENT[slug] : null;

  if (req.method === "POST") {
    let password = "";
    try {
      password = await readPassword(req);
    } catch {
      return send(res, 400, { error: "Invalid request" });
    }
    if (!same(password, secret)) {
      await new Promise((r) => setTimeout(r, 600));
      return send(res, 401, { error: "Wrong password." });
    }
    const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
    const secure = process.env.VERCEL ? "; Secure" : "";
    res.setHeader(
      "Set-Cookie",
      `${COOKIE}=${exp}.${sign(exp, secret)}; Path=/api/case; HttpOnly; SameSite=Strict; Max-Age=${MAX_AGE}${secure}`
    );
  } else if (req.method !== "GET") {
    return send(res, 405, { error: "Method not allowed" });
  } else if (!hasAccess(req, secret)) {
    return send(res, 401, { error: "Password required" });
  }

  if (!content) return send(res, 404, { error: "Not found" });
  return send(res, 200, { content });
}
