import { aiConfigured, aiInfo } from "@/lib/ai/server";

export const dynamic = "force-dynamic";

/** Informa al cliente de qué integraciones están activas (sin exponer ninguna clave). */
export function GET() {
  return Response.json({
    ai: aiConfigured(),
    ...aiInfo(), // proveedor, modelo y si acepta PDF directamente
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    requireAuthForAI: process.env.REQUIRE_AUTH_FOR_AI === "true",
  });
}
