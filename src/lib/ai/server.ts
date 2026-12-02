import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod/v4";

/**
 * Cliente de IA (solo servidor).
 * La clave ANTHROPIC_API_KEY se lee de las variables de entorno del servidor
 * y nunca se envía al navegador.
 */

export const AI_MODEL = process.env.AI_MODEL?.trim() || "claude-opus-5-5";
const EFFORT = (["low", "medium", "high"] as const).find((e) => e === process.env.AI_EFFORT?.trim()) ?? "medium";

// Modelos que admiten el parámetro de reintento automático con otro modelo si el
// primero rechaza la petición por política de seguridad.
const FALLBACK_MODELS = ["claude-opus-5-5", "claude-opus-5", "claude-fable-5-2", "claude-fable-5-1", "claude-sonnet-5-5"];
const useFallbacks = FALLBACK_MODELS.includes(AI_MODEL);

export const aiConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY?.trim());

let client: Anthropic | null = null;
function getClient() {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 2 });
  return client;
}

function commonParams() {
  return {
    model: AI_MODEL,
    output_config: { effort: EFFORT },
    ...(useFallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  };
}

export class AIError extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
  }
}

/** Traduce errores del SDK a mensajes comprensibles para el estudiante. */
export function toAIError(err: unknown): AIError {
  if (err instanceof AIError) return err;
  if (err instanceof Anthropic.AuthenticationError) return new AIError("La clave de la API de IA no es válida. Revisa ANTHROPIC_API_KEY.", 500);
  if (err instanceof Anthropic.PermissionDeniedError) return new AIError("La clave de IA no tiene permiso para usar este modelo.", 500);
  if (err instanceof Anthropic.NotFoundError) return new AIError(`El modelo «${AI_MODEL}» no existe o no está disponible. Revisa AI_MODEL.`, 500);
  if (err instanceof Anthropic.RateLimitError) return new AIError("La IA está recibiendo demasiadas peticiones. Espera unos segundos y vuelve a intentarlo.", 429);
  if (err instanceof Anthropic.BadRequestError) return new AIError("La petición a la IA no es válida (¿el archivo es demasiado grande o está dañado?).", 400);
  if (err instanceof Anthropic.APIConnectionError) return new AIError("No se pudo conectar con el servicio de IA. Comprueba la conexión del servidor.", 503);
  if (err instanceof Anthropic.APIError) return new AIError(`Error del servicio de IA (${err.status ?? "desconocido"}). Inténtalo de nuevo.`, 502);
  return new AIError("Error inesperado al generar la respuesta.", 500);
}

const REFUSAL_MSG = "La IA no ha podido responder a esta petición. Prueba a reformularla.";

/** Llamada con salida estructurada validada por un esquema Zod. */
export async function generateStructured<T extends z.ZodType>(opts: {
  system: string;
  content: Anthropic.Beta.BetaContentBlockParam[] | string;
  schema: T;
  maxTokens?: number;
}): Promise<z.infer<T>> {
  const stream = getClient().beta.messages.stream({
    ...commonParams(),
    max_tokens: opts.maxTokens ?? 16000,
    system: opts.system,
    messages: [{ role: "user", content: opts.content }],
    output_config: { effort: EFFORT, format: betaZodOutputFormat(opts.schema) },
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new AIError(REFUSAL_MSG, 422);
  if (msg.stop_reason === "max_tokens") throw new AIError("La respuesta era demasiado larga. Prueba con un texto más corto o menos preguntas.", 422);
  const text = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  try {
    return opts.schema.parse(JSON.parse(text)) as z.infer<T>;
  } catch {
    throw new AIError("La IA devolvió un formato inesperado. Inténtalo de nuevo.", 502);
  }
}

/** Chat en streaming: devuelve un ReadableStream de texto plano. */
export function streamChat(opts: { system: string; messages: Anthropic.Beta.BetaMessageParam[] }): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        const stream = getClient().beta.messages.stream({
          ...commonParams(),
          max_tokens: 32000,
          system: opts.system,
          messages: opts.messages,
        });
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode(`\n\n_${REFUSAL_MSG}_`));
        if (final.stop_reason === "max_tokens") controller.enqueue(encoder.encode("\n\n_(Respuesta cortada por longitud. Pídeme que continúe.)_"));
      } catch (err) {
        const e = toAIError(err);
        controller.enqueue(encoder.encode(`\n\n[[ERROR]]${e.message}`));
      } finally {
        controller.close();
      }
    },
  });
}

export type Attachment = { name: string; kind: "image" | "pdf" | "text"; mediaType: string; data: string };

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;

/** Convierte adjuntos del cliente en bloques de contenido de la API. */
export function attachmentBlocks(atts: Attachment[] = []): Anthropic.Beta.BetaContentBlockParam[] {
  const blocks: Anthropic.Beta.BetaContentBlockParam[] = [];
  for (const a of atts) {
    if (a.kind === "image") {
      const mt = IMAGE_TYPES.find((t) => t === a.mediaType);
      if (!mt) throw new AIError(`Formato de imagen no admitido: ${a.mediaType}. Usa JPG, PNG, GIF o WEBP.`, 400);
      blocks.push({ type: "image", source: { type: "base64", media_type: mt, data: a.data } });
    } else if (a.kind === "pdf") {
      blocks.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: a.data }, title: a.name });
    } else {
      blocks.push({ type: "text", text: `<documento nombre="${a.name.replace(/"/g, "")}">\n${a.data}\n</documento>` });
    }
  }
  return blocks;
}
