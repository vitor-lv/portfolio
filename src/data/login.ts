/** Confere a senha no servidor. Devolve false se estiver errada; lança erro se o servidor falhar. */
export async function login(area: "cms" | "workspace", password: string): Promise<boolean> {
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ area, password }),
  });
  if (res.status === 401) return false;
  if (!res.ok) throw new Error(`Login ${res.status}`);
  return true;
}
