export const COURSES = [
  "5.º Primaria",
  "6.º Primaria",
  "1.º ESO",
  "2.º ESO",
  "3.º ESO",
  "4.º ESO",
  "1.º Bachillerato",
  "2.º Bachillerato",
  "Formación Profesional",
  "Universidad",
  "Oposiciones",
  "Aprendizaje autodidacta",
];

export const SUBJECTS = [
  "Matemáticas",
  "Lengua",
  "Inglés",
  "Física y Química",
  "Biología",
  "Historia",
  "Geografía",
  "Filosofía",
  "Economía",
  "Tecnología",
  "Informática",
  "Química",
  "Física",
  "Dibujo técnico",
  "Latín",
  "Francés",
  "Música",
  "Arte",
];

const PALETTE = ["#2563ff", "#8b5cf6", "#06b6d4", "#ec4899", "#f59e0b", "#10b981", "#ef4444", "#6366f1", "#14b8a6", "#a855f7"];

/** Color estable por asignatura (hash del nombre). */
export function subjectColor(name = ""): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export const AVATARS = ["🦊", "🐼", "🦉", "🐙", "🚀", "🧠", "🌟", "🐯", "🦄", "🐧", "🌈", "⚡"];

export const LEVEL_LABEL = {
  basico: "Básico — explicaciones muy sencillas",
  intermedio: "Intermedio — nivel de clase",
  avanzado: "Avanzado — más rigor y profundidad",
} as const;

export const DIFFICULTY_LABEL = { facil: "Fácil", media: "Media", dificil: "Difícil" } as const;
