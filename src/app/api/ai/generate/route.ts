import { z } from "zod/v4";
import type Anthropic from "@anthropic-ai/sdk";
import { aiConfigured, attachmentBlocks, generateStructured, toAIError } from "@/lib/ai/server";
import { ExamSchema, FlashcardsSchema, GradeSchema, LessonSchema, SummarySchema } from "@/lib/ai/schemas";
import { examSystem, flashcardsSystem, gradeSystem, lessonSystem, summarySystem } from "@/lib/ai/prompts";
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

const DIFF = { facil: "fácil", media: "media", dificil: "difícil" } as const;
const TYPE_NAMES = { mcq: "tipo test", tf: "verdadero/falso", open: "abiertas" } as const;

const Body = z.discriminatedUnion("task", [
  z.object({
    task: z.literal("exam"),
    subject: z.string().min(1).max(80),
    topic: z.string().min(1).max(160),
    difficulty: z.enum(["facil", "media", "dificil"]),
    count: z.number().int().min(1).max(25),
    types: z.array(z.enum(["mcq", "tf", "open"])).min(1),
    course: z.string().max(80).optional(),
    notes: z.string().max(60_000).optional(),
    weakConcepts: z.array(z.string().max(120)).max(10).optional(),
  }),
  z.object({
    task: z.literal("grade"),
    subject: z.string().max(80),
    items: z
      .array(z.object({ index: z.number().int(), question: z.string().max(4000), modelAnswer: z.string().max(4000), answer: z.string().max(6000) }))
      .min(1)
      .max(25),
  }),
  z.object({
    task: z.literal("flashcards"),
    text: z.string().max(80_000).optional(),
    attachments: z.array(AttachmentInput).max(3).optional(),
    count: z.number().int().min(1).max(40),
  }),
  z.object({
    task: z.literal("summarize"),
    text: z.string().max(150_000).optional(),
    attachments: z.array(AttachmentInput).max(3).optional(),
    course: z.string().max(80).optional(),
  }),
  z.object({
    task: z.literal("lesson"),
    category: z.string().max(60),
    avoid: z.array(z.string().max(200)).max(60).optional(),
  }),
]);

/** Tareas de IA con salida estructurada (JSON validado). */
export async function POST(req: Request) {
  if (!aiConfigured()) return Response.json({ error: "IA no configurada", demo: true }, { status: 503 });
  const blocked = await guard(req);
  if (blocked) return blocked;

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "Petición no válida. Revisa los datos del formulario." }, { status: 400 });
  }

  try {
    switch (body.task) {
      case "exam": {
        const types = body.types.map((t) => TYPE_NAMES[t]).join(", ");
        const text = [
          `Crea un examen de práctica de ${body.count} preguntas.`,
          `Asignatura: ${body.subject}. Tema: ${body.topic}. Dificultad: ${DIFF[body.difficulty]}.`,
          body.course ? `Curso del estudiante: ${body.course}.` : "",
          `Tipos de pregunta permitidos (repártelos de forma equilibrada): ${types}.`,
          body.weakConcepts?.length ? `El estudiante ha fallado antes en: ${body.weakConcepts.join("; ")}. Incluye alguna pregunta que refuerce esos conceptos.` : "",
          body.notes ? `Basa las preguntas en estos apuntes del estudiante:\n<apuntes>\n${body.notes}\n</apuntes>` : "",
        ].filter(Boolean).join("\n");
        const out = await generateStructured({ system: examSystem(), content: text, schema: ExamSchema });
        return Response.json(out);
      }
      case "grade": {
        const text =
          `Asignatura: ${body.subject}. Corrige estas respuestas abiertas:\n\n` +
          body.items
            .map((it) => `### Pregunta ${it.index}\n${it.question}\nRespuesta modelo: ${it.modelAnswer}\n<respuesta_estudiante>\n${it.answer || "(en blanco)"}\n</respuesta_estudiante>`)
            .join("\n\n");
        const out = await generateStructured({ system: gradeSystem(), content: text, schema: GradeSchema });
        return Response.json(out);
      }
      case "flashcards": {
        const content: Anthropic.Beta.BetaContentBlockParam[] = [
          ...attachmentBlocks(body.attachments),
          { type: "text", text: `Crea hasta ${body.count} flashcards a partir de este material.${body.text ? `\n<apuntes>\n${body.text}\n</apuntes>` : ""}` },
        ];
        if (!body.text && !body.attachments?.length) return Response.json({ error: "No hay contenido para crear tarjetas." }, { status: 400 });
        const out = await generateStructured({ system: flashcardsSystem(), content, schema: FlashcardsSchema });
        return Response.json(out);
      }
      case "summarize": {
        if (!body.text && !body.attachments?.length) return Response.json({ error: "No hay contenido para resumir." }, { status: 400 });
        const content: Anthropic.Beta.BetaContentBlockParam[] = [
          ...attachmentBlocks(body.attachments),
          { type: "text", text: `Analiza y resume este material de estudio${body.course ? ` para un estudiante de ${body.course}` : ""}.${body.text ? `\n<apuntes>\n${body.text}\n</apuntes>` : ""}` },
        ];
        const out = await generateStructured({ system: summarySystem(), content, schema: SummarySchema });
        return Response.json(out);
      }
      case "lesson": {
        const text = `Crea una microlección nueva de la categoría «${body.category}».${body.avoid?.length ? ` No repitas estos temas: ${body.avoid.join("; ")}.` : ""}`;
        const out = await generateStructured({ system: lessonSystem(), content: text, schema: LessonSchema });
        return Response.json(out);
      }
    }
  } catch (err) {
    const e = toAIError(err);
    return Response.json({ error: e.message }, { status: e.status });
  }
}
