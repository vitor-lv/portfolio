import type { IncomingMessage, ServerResponse } from "node:http";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

const sha = (v: string) => new Uint8Array(createHash("sha256").update(v).digest());
export const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

const sign = (area: string, exp: string, secret: string) =>
  createHmac("sha256", secret).update(`${area}:${exp}`).digest("hex");

/** Cookie assinado com a própria senha: trocar a senha derruba os acessos antigos. */
export function grant(res: ServerResponse, area: string, path: string, secret: string) {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  const secure = process.env.VERCEL ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `lv_${area}=${exp}.${sign(area, exp, secret)}; Path=${path}; HttpOnly; SameSite=Strict; Max-Age=${MAX_AGE}${secure}`
  );
}

export function hasAccess(req: IncomingMessage, area: string, secret: string) {
  const name = `lv_${area}=`;
  const raw = (req.headers.cookie ?? "")
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(name));
  const [exp, sig] = (raw?.slice(name.length) ?? "").split(".");
  if (!exp || !sig || !same(sig, sign(area, exp, secret))) return false;
  return Number(exp) > Date.now() / 1000;
}

/** A Vercel já entrega o JSON lido em req.body; no dev server ele vem como stream. */
export async function readJson(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  let body: unknown = req.body;
  if (body === undefined) {
    let text = "";
    for await (const chunk of req) {
      text += chunk;
      if (text.length > 50_000) throw new Error("Too large");
    }
    body = JSON.parse(text);
  }
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

export function send(res: ServerResponse, status: number, data: object) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store");
  res.end(JSON.stringify(data));
}

/** Confere a senha, com uma espera a cada erro. */
export async function checkPassword(password: unknown, secret: string) {
  if (typeof password === "string" && same(password, secret)) return true;
  await new Promise((r) => setTimeout(r, 600));
  return false;
}
