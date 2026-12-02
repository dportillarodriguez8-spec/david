import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod/v4";

/**
 * Cliente de IA (solo servidor). Las claves se leen de variables de entorno del
 * servidor y nunca se envían al navegador.
 *
 * Proveedores admitidos (se usa el primero que tenga clave):
 *  1. Anthropic (Claude)          → ANTHROPIC_API_KEY
 *  2. Groq (plan gratuito)        → GROQ_API_KEY
 *  3. Google Gemini (plan gratis) → GEMINI_API_KEY
 *  4. Cualquier API compatible con OpenAI (OpenRouter, etc.)
 *                                 → OPENAI_COMPAT_API_KEY + OPENAI_COMPAT_BASE_URL
 * El modelo se elige con AI_MODEL (cada proveedor tiene un valor por defecto).
 */

type ProviderId = "anthropic" | "groq" | "gemini" | "openai-compatible";

interface ProviderConfig {
  id: ProviderId;
  name: string;
  apiKey: string;
  baseUrl?: string;
  defaultModel: string;
  /** ¿Acepta PDF directamente? Si no, el navegador extrae el texto antes de enviarlo. */
  pdfInput: boolean;
}

function detectProvider(): ProviderConfig | null {
  const env = (k: string) => process.env[k]?.trim() || "";
  const forced = env("AI_PROVIDER") as ProviderId | "";
  const candidates: ProviderConfig[] = [];
  if (env("ANTHROPIC_API_KEY")) candidates.push({ id: "anthropic", name: "Anthropic (Claude)", apiKey: env("ANTHROPIC_API_KEY"), defaultModel: "claude-opus-5-5", pdfInput: true });
  if (env("GROQ_API_KEY")) candidates.push({ id: "groq", name: "Groq", apiKey: env("GROQ_API_KEY"), baseUrl: "https://api.groq.com/openai/v1", defaultModel: "llama-3.3-70b-versatile", pdfInput: false });
  if (env("GEMINI_API_KEY")) candidates.push({ id: "gemini", name: "Google Gemini", apiKey: env("GEMINI_API_KEY"), baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", defaultModel: "gemini-3.5-flash-lite", pdfInput: false });
  if (env("OPENAI_COMPAT_API_KEY") && env("OPENAI_COMPAT_BASE_URL"))
    candidates.push({ id: "openai-compatible", name: env("OPENAI_COMPAT_NAME") || "Proveedor de IA", apiKey: env("OPENAI_COMPAT_API_KEY"), baseUrl: env("OPENAI_COMPAT_BASE_URL").replace(/\/$/, ""), defaultModel: "", pdfInput: false });
  return (forced && candidates.find((c) => c.id === forced)) || candidates[0] || null;
}

const PROVIDER = detectProvider();
export const AI_MODEL = process.env.AI_MODEL?.trim() || PROVIDER?.defaultModel || "";
export const aiConfigured = () => Boolean(PROVIDER && AI_MODEL);
export const aiInfo = () => ({ provider: PROVIDER?.name ?? null, model: aiConfigured() ? AI_MODEL : null, pdfInput: PROVIDER?.pdfInput ?? false });

const EFFORT = (["low", "medium", "high"] as const).find((e) => e === process.env.AI_EFFORT?.trim()) ?? "medium";

export class AIError extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
  }
}

const REFUSAL_MSG = "La IA no ha podido responder a esta petición. Prueba a reformularla.";

export type Attachment = { name: string; kind: "image" | "pdf" | "text"; mediaType: string; data: string };
export type ChatTurn = { role: "user" | "assistant"; content: string };

/* ═════════════════════════ Interfaz común ═════════════════════════ */

/** Respuesta con salida estructurada validada por un esquema Zod. */
export async function generateStructured<T extends z.ZodType>(opts: { system: string; text: string; attachments?: Attachment[]; schema: T; maxTokens?: number }): Promise<z.infer<T>> {
  if (!PROVIDER) throw new AIError("IA no configurada.", 503);
  return PROVIDER.id === "anthropic" ? anthropicStructured(opts) : compatStructured(PROVIDER, opts);
}

/** Chat en streaming: devuelve un ReadableStream de texto plano. Los adjuntos van con el último mensaje. */
export function streamChat(opts: { system: string; messages: ChatTurn[]; attachments?: Attachment[] }): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      const write = (t: string) => controller.enqueue(encoder.encode(t));
      try {
        if (!PROVIDER) throw new AIError("IA no configurada.", 503);
        if (PROVIDER.id === "anthropic") await anthropicStream(opts, write);
        else await compatStream(PROVIDER, opts, write);
      } catch (err) {
        write(`\n\n[[ERROR]]${toAIError(err).message}`);
      } finally {
        controller.close();
      }
    },
  });
}

/** Traduce errores a mensajes comprensibles para el estudiante. */
export function toAIError(err: unknown): AIError {
  if (err instanceof AIError) return err;
  if (err instanceof Anthropic.AuthenticationError) return new AIError("La clave de la API de IA no es válida. Revisa la variable de entorno de la clave.", 500);
  if (err instanceof Anthropic.PermissionDeniedError) return new AIError("La clave de IA no tiene permiso para usar este modelo.", 500);
  if (err instanceof Anthropic.NotFoundError) return new AIError(`El modelo «${AI_MODEL}» no existe o no está disponible. Revisa AI_MODEL.`, 500);
  if (err instanceof Anthropic.RateLimitError) return new AIError("La IA está recibiendo demasiadas peticiones. Espera unos segundos y vuelve a intentarlo.", 429);
  if (err instanceof Anthropic.BadRequestError) return new AIError("La petición a la IA no es válida (¿el archivo es demasiado grande o está dañado?).", 400);
  if (err instanceof Anthropic.APIConnectionError) return new AIError("No se pudo conectar con el servicio de IA. Comprueba la conexión del servidor.", 503);
  if (err instanceof Anthropic.APIError) return new AIError(`Error del servicio de IA (${err.status ?? "desconocido"}). Inténtalo de nuevo.`, 502);
  return new AIError("Error inesperado al generar la respuesta.", 500);
}

/* ═════════════════════════ Anthropic (Claude) ═════════════════════════ */

// Modelos que admiten reintento automático con otro modelo si el primero rechaza la petición.
const FALLBACK_MODELS = ["claude-opus-5-5", "claude-opus-5", "claude-fable-5-2", "claude-fable-5-1", "claude-sonnet-5-5"];

let anthropicClient: Anthropic | null = null;
function getAnthropic() {
  if (!anthropicClient) anthropicClient = new Anthropic({ apiKey: PROVIDER!.apiKey, maxRetries: 2 });
  return anthropicClient;
}

function anthropicParams() {
  return {
    model: AI_MODEL,
    ...(FALLBACK_MODELS.includes(AI_MODEL) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  };
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;

function anthropicBlocks(atts: Attachment[] = []): Anthropic.Beta.BetaContentBlockParam[] {
  return atts.map((a): Anthropic.Beta.BetaContentBlockParam => {
    if (a.kind === "image") {
      const mt = IMAGE_TYPES.find((t) => t === a.mediaType);
      if (!mt) throw new AIError(`Formato de imagen no admitido: ${a.mediaType}. Usa JPG, PNG, GIF o WEBP.`, 400);
      return { type: "image", source: { type: "base64", media_type: mt, data: a.data } };
    }
    if (a.kind === "pdf") return { type: "document", source: { type: "base64", media_type: "application/pdf", data: a.data }, title: a.name };
    return { type: "text", text: docText(a) };
  });
}

const docText = (a: Attachment) => `<documento nombre="${a.name.replace(/"/g, "")}">\n${a.data}\n</documento>`;

async function anthropicStructured<T extends z.ZodType>(opts: { system: string; text: string; attachments?: Attachment[]; schema: T; maxTokens?: number }): Promise<z.infer<T>> {
  try {
    const stream = getAnthropic().beta.messages.stream({
      ...anthropicParams(),
      max_tokens: opts.maxTokens ?? 16000,
      system: opts.system,
      messages: [{ role: "user", content: [...anthropicBlocks(opts.attachments), { type: "text", text: opts.text }] }],
      output_config: { effort: EFFORT, format: betaZodOutputFormat(opts.schema) },
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") throw new AIError(REFUSAL_MSG, 422);
    if (msg.stop_reason === "max_tokens") throw new AIError("La respuesta era demasiado larga. Prueba con un texto más corto o menos preguntas.", 422);
    const text = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    return parseWith(opts.schema, text);
  } catch (err) {
    throw toAIError(err);
  }
}

async function anthropicStream(opts: { system: string; messages: ChatTurn[]; attachments?: Attachment[] }, write: (t: string) => void) {
  const msgs: Anthropic.Beta.BetaMessageParam[] = opts.messages.map((m, i) =>
    i === opts.messages.length - 1 && m.role === "user" && opts.attachments?.length
      ? { role: "user", content: [...anthropicBlocks(opts.attachments), { type: "text", text: m.content || "Analiza este material y explícamelo." }] }
      : { role: m.role, content: m.content || "(sin texto)" },
  );
  const stream = getAnthropic().beta.messages.stream({ ...anthropicParams(), max_tokens: 32000, system: opts.system, messages: msgs, output_config: { effort: EFFORT } });
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") write(event.delta.text);
  }
  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") write(`\n\n_${REFUSAL_MSG}_`);
  if (final.stop_reason === "max_tokens") write("\n\n_(Respuesta cortada por longitud. Pídeme que continúe.)_");
}

/* ═════════════════ Proveedores compatibles con OpenAI (Groq, Gemini…) ═════════════════ */

type CompatPart = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
type CompatMessage = { role: "system" | "user" | "assistant"; content: string | CompatPart[] };

function compatContent(text: string, atts: Attachment[] = []): string | CompatPart[] {
  if (!atts.length) return text;
  const parts: CompatPart[] = atts.map((a) => {
    if (a.kind === "image") return { type: "image_url", image_url: { url: `data:${a.mediaType};base64,${a.data}` } };
    if (a.kind === "pdf") throw new AIError("Este proveedor de IA no lee PDF directamente. Vuelve a subir el archivo (la app extraerá su texto).", 400);
    return { type: "text", text: docText(a) };
  });
  return [...parts, { type: "text", text }];
}

async function compatFetch(p: ProviderConfig, body: Record<string, unknown>): Promise<Response> {
  let res: Response | null = null;
  // Los planes gratuitos se saturan a veces (503/500): se reintenta hasta 3 veces con espera creciente.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      res = await fetch(`${p.baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.apiKey}` },
        body: JSON.stringify({ model: AI_MODEL, ...body }),
      });
    } catch {
      if (attempt === 2) throw new AIError(`No se pudo conectar con ${p.name}. Comprueba la conexión del servidor.`, 503);
      res = null;
    }
    if (res && (res.ok || ![500, 502, 503, 504].includes(res.status))) break;
    if (attempt < 2) await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
  }
  if (!res) throw new AIError(`No se pudo conectar con ${p.name}.`, 503);
  if (res.ok) return res;
  const detail = await res.text().catch(() => "");
  if ([500, 502, 503, 504].includes(res.status)) throw new AIError(`${p.name} está saturado en este momento. Espera unos segundos y vuelve a intentarlo.`, 503);
  const hasImage = /image|vision|multimodal/i.test(detail);
  if (res.status === 401 || res.status === 403) throw new AIError(`La clave de ${p.name} no es válida o no tiene permiso. Revisa la variable de entorno.`, 500);
  if (res.status === 404 || /model.*(not|does not) (found|exist)|decommissioned|deprecated/i.test(detail))
    throw new AIError(`El modelo «${AI_MODEL}» no existe o ya no está disponible en ${p.name}. Pon en AI_MODEL un modelo de su lista actual.`, 500);
  if (res.status === 429) throw new AIError(`Se ha alcanzado el límite gratuito de ${p.name}. Espera un poco (o hasta mañana) y vuelve a intentarlo.`, 429);
  if (res.status === 400 && hasImage) throw new AIError("El modelo de IA configurado no admite imágenes. Pega el texto o usa un modelo con visión en AI_MODEL.", 400);
  if (res.status === 413) throw new AIError("El contenido es demasiado largo para este proveedor. Prueba con un texto más corto.", 413);
  throw new AIError(`Error de ${p.name} (${res.status}). Inténtalo de nuevo.`, 502);
}

async function compatStructured<T extends z.ZodType>(p: ProviderConfig, opts: { system: string; text: string; attachments?: Attachment[]; schema: T; maxTokens?: number }): Promise<z.infer<T>> {
  const jsonSchema = JSON.stringify(z.toJSONSchema(opts.schema));
  const system = `${opts.system}\n\nResponde ÚNICAMENTE con un objeto JSON válido (sin texto antes ni después, sin bloques de código) que cumpla exactamente este JSON Schema; incluye todas las propiedades obligatorias:\n${jsonSchema}`;
  const messages: CompatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: compatContent(opts.text, opts.attachments) },
  ];
  // Hasta 2 intentos: si el JSON no cumple el esquema, se le pide a la IA que lo corrija.
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await compatFetch(p, { messages, response_format: { type: "json_object" }, temperature: 0.4, max_tokens: opts.maxTokens ?? 8000 });
    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content ?? "";
    if (data?.choices?.[0]?.finish_reason === "length") throw new AIError("La respuesta era demasiado larga. Prueba con un texto más corto o menos preguntas.", 422);
    try {
      return parseWith(opts.schema, text);
    } catch (e) {
      if (attempt === 1) throw e;
      messages.push({ role: "assistant", content: text }, { role: "user", content: "Ese JSON no cumple el esquema (faltan propiedades o tienen un tipo incorrecto). Devuelve de nuevo el objeto JSON completo y válido." });
    }
  }
  throw new AIError("La IA devolvió un formato inesperado. Inténtalo de nuevo.", 502);
}

async function compatStream(p: ProviderConfig, opts: { system: string; messages: ChatTurn[]; attachments?: Attachment[] }, write: (t: string) => void) {
  const messages: CompatMessage[] = [
    { role: "system", content: opts.system },
    ...opts.messages.map((m, i): CompatMessage =>
      i === opts.messages.length - 1 && m.role === "user" && opts.attachments?.length
        ? { role: "user", content: compatContent(m.content || "Analiza este material y explícamelo.", opts.attachments) }
        : { role: m.role, content: m.content || "(sin texto)" },
    ),
  ];
  const res = await compatFetch(p, { messages, stream: true, temperature: 0.6 });
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let finish: string | null = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const l = line.trim();
      if (!l.startsWith("data:")) continue;
      const payload = l.slice(5).trim();
      if (payload === "[DONE]") continue;
      try {
        const j = JSON.parse(payload);
        const delta = j?.choices?.[0]?.delta?.content;
        if (delta) write(delta);
        finish = j?.choices?.[0]?.finish_reason ?? finish;
      } catch {
        /* fragmento incompleto: se ignora */
      }
    }
  }
  if (finish === "length") write("\n\n_(Respuesta cortada por longitud. Pídeme que continúe.)_");
}

/* ═════════════════════════ Utilidades ═════════════════════════ */

function parseWith<T extends z.ZodType>(schema: T, text: string): z.infer<T> {
  const clean = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  try {
    return schema.parse(JSON.parse(start >= 0 ? clean.slice(start, end + 1) : clean)) as z.infer<T>;
  } catch {
    throw new AIError("La IA devolvió un formato inesperado. Inténtalo de nuevo.", 502);
  }
}
