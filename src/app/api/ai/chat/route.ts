import { z } from "zod/v4";
import type Anthropic from "@anthropic-ai/sdk";
import { aiConfigured, attachmentBlocks, streamChat, toAIError } from "@/lib/ai/server";
import { tutorSystem } from "@/lib/ai/prompts";
import { guard } from "@/lib/ai/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const AttachmentInput = z.object({
  name: z.string().max(200),
  kind: z.enum(["image", "pdf", "text"]),
  mediaType: z.string().max(100),
  data: z.string().max(20_000_000),
});

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(60_000) }))
    .min(1)
    .max(100),
  attachments: z.array(AttachmentInput).max(5).optional(),
  context: z
    .object({
      name: z.string().max(80).optional(),
      course: z.string().max(80).optional(),
      level: z.string().max(20).optional(),
      subject: z.string().max(80).optional(),
    })
    .optional(),
});

/** Profesor IA: respuesta en streaming de texto. */
export async function POST(req: Request) {
  if (!aiConfigured()) return Response.json({ error: "IA no configurada", demo: true }, { status: 503 });
  const blocked = await guard(req);
  if (blocked) return blocked;

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "Petición no válida." }, { status: 400 });
  }

  try {
    // Historial: los adjuntos solo se envían con el último mensaje del usuario.
    const msgs = body.messages.filter((m) => m.content.trim() || m.role === "user");
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    const apiMessages: Anthropic.Beta.BetaMessageParam[] = msgs.map((m, i) => {
      const isLast = i === msgs.length - 1;
      if (isLast && m.role === "user" && body.attachments?.length) {
        return {
          role: "user",
          content: [...attachmentBlocks(body.attachments), { type: "text", text: m.content || "Analiza este material y explícamelo." }],
        };
      }
      return { role: m.role, content: m.content || "(sin texto)" };
    });

    const stream = streamChat({ system: tutorSystem(body.context ?? {}), messages: apiMessages });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
    });
  } catch (err) {
    const e = toAIError(err);
    return Response.json({ error: e.message }, { status: e.status });
  }
}
