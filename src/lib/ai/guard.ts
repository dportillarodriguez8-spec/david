import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Protección de los endpoints de IA:
 *  1. Límite de peticiones por IP (en memoria; para producción multi-instancia
 *     conviene un almacén compartido como Upstash Redis).
 *  2. Opcional: exigir sesión de Supabase (REQUIRE_AUTH_FOR_AI=true) para que
 *     solo usuarios registrados consuman la API de IA.
 */

const WINDOW_MS = 5 * 60_000;
const MAX_REQUESTS = Number(process.env.AI_RATE_LIMIT ?? 40);
const hits = new Map<string, number[]>();

export function rateLimit(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_REQUESTS) {
    hits.set(ip, list);
    return false;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return true;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export async function checkAuth(req: Request): Promise<string | null> {
  if (process.env.REQUIRE_AUTH_FOR_AI !== "true") return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return "Inicia sesión para usar la IA.";
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return "Tu sesión ha caducado. Vuelve a iniciar sesión.";
  return null;
}

export async function guard(req: Request): Promise<Response | null> {
  if (!rateLimit(clientIp(req))) {
    return Response.json({ error: "Has hecho muchas peticiones seguidas. Espera un par de minutos." }, { status: 429 });
  }
  const authError = await checkAuth(req);
  if (authError) return Response.json({ error: authError }, { status: 401 });
  return null;
}
