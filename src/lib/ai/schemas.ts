import { z } from "zod/v4";

/**
 * Esquemas de salida estructurada para la IA.
 * Todos los campos son obligatorios (más robusto con salidas estructuradas);
 * los que no aplican se rellenan con valores vacíos y se normalizan después.
 */

export const ExamSchema = z.object({
  questions: z.array(
    z.object({
      type: z.enum(["mcq", "tf", "open"]),
      question: z.string(),
      options: z.array(z.string()).describe("4 opciones si type=mcq; vacío en otro caso"),
      correctIndex: z.number().int().describe("índice de la opción correcta (0-3) si mcq; -1 en otro caso"),
      correctBool: z.boolean().describe("respuesta si type=tf; false en otro caso"),
      modelAnswer: z.string().describe("respuesta modelo si type=open; vacío en otro caso"),
      keywords: z.array(z.string()).describe("3-6 ideas clave que debe contener una respuesta abierta correcta"),
      explanation: z.string().describe("por qué la respuesta correcta lo es y por qué fallan las otras"),
      concept: z.string().describe("concepto concreto que evalúa la pregunta (2-5 palabras)"),
    }),
  ),
});

export const GradeSchema = z.object({
  results: z.array(
    z.object({
      index: z.number().int(),
      verdict: z.enum(["correct", "partial", "incorrect"]),
      feedback: z.string().describe("explicación breve y constructiva dirigida al estudiante, en segunda persona"),
    }),
  ),
});

export const FlashcardsSchema = z.object({
  cards: z.array(z.object({ front: z.string(), back: z.string() })),
});

export const SummarySchema = z.object({
  title: z.string(),
  overview: z.string(),
  sections: z.array(z.object({ heading: z.string(), points: z.array(z.string()) })),
  keyConcepts: z.array(z.object({ term: z.string(), definition: z.string() })),
  dates: z.array(z.object({ date: z.string(), event: z.string() })),
  formulas: z.array(z.object({ formula: z.string(), meaning: z.string() })),
  outline: z.array(z.string()).describe("esquema jerárquico; cada nivel de profundidad se indenta con 2 espacios"),
  questions: z.array(z.object({ question: z.string(), answer: z.string() })),
});

export const LessonSchema = z.object({
  title: z.string(),
  hook: z.string(),
  explanation: z.array(z.string()),
  examples: z.array(z.string()),
  curiosities: z.array(z.string()),
  quiz: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correctIndex: z.number().int(),
      explanation: z.string(),
    }),
  ),
  recommendation: z.string(),
});

export const RecommendSchema = z.object({
  recommendations: z.array(z.object({ title: z.string(), detail: z.string() })),
});
