import type { ChatMessage, ExplanationLevel } from "../types";
import { normalize } from "../utils";

/**
 * PROFESOR EN MODO DEMOSTRACIÓN (sin IA).
 * - Resuelve paso a paso ecuaciones de 1.er y 2.º grado y operaciones aritméticas.
 * - Explica un conjunto limitado de temas escritos a mano, adaptados al nivel.
 * - Para cualquier otra pregunta, lo dice claramente y explica cómo activar la IA.
 */

interface Topic {
  id: string;
  title: string;
  keywords: string[];
  simple: string;
  detail: string;
  example: string;
  check: { q: string; a: string };
}

const TOPICS: Topic[] = [
  {
    id: "fotosintesis",
    title: "La fotosíntesis",
    keywords: ["fotosintesis", "clorofila", "cloroplasto"],
    simple: "Las plantas fabrican su propio alimento usando la **luz del sol**. Toman **agua** por las raíces y **dióxido de carbono (CO₂)** del aire, y con la energía de la luz los convierten en **glucosa** (azúcar, su comida). Como «residuo» sueltan **oxígeno**, el que respiramos.",
    detail: "Ocurre en los **cloroplastos**, gracias a la **clorofila**. Tiene dos fases:\n1. **Fase luminosa** (membranas de los tilacoides): la luz rompe moléculas de agua, se libera O₂ y se obtiene energía química (ATP y NADPH).\n2. **Fase oscura o ciclo de Calvin** (estroma): esa energía se usa para fijar el CO₂ y fabricar glucosa.\n\nEcuación global: **6 CO₂ + 6 H₂O + luz → C₆H₁₂O₆ + 6 O₂**",
    example: "Una planta en una habitación oscura acaba amarilleando: sin luz no puede hacer la fase luminosa y se queda sin energía para fabricar glucosa.",
    check: { q: "¿Qué gas toman las plantas del aire para hacer la fotosíntesis y cuál liberan?", a: "Toman CO₂ y liberan O₂." },
  },
  {
    id: "pitagoras",
    title: "El teorema de Pitágoras",
    keywords: ["pitagoras", "hipotenusa", "cateto"],
    simple: "En un triángulo con un **ángulo recto** (90°), el lado más largo se llama **hipotenusa** y los otros dos, **catetos**. Pitágoras descubrió que: **catetoₐ² + catetoᵦ² = hipotenusa²**.",
    detail: "Formalmente: si a y b son los catetos y c la hipotenusa de un triángulo rectángulo, entonces **a² + b² = c²**. Solo funciona en triángulos rectángulos. Sirve para calcular un lado conociendo los otros dos:\n- Hipotenusa: c = √(a² + b²)\n- Cateto: a = √(c² − b²)\n\nTambién funciona al revés (recíproco): si a² + b² = c², el triángulo es rectángulo.",
    example: "Catetos 6 y 8: c² = 36 + 64 = 100 → **c = 10**. Una escalera de 5 m apoyada a 3 m de la pared llega a una altura de √(25 − 9) = **4 m**.",
    check: { q: "Si los catetos miden 5 y 12, ¿cuánto mide la hipotenusa?", a: "13, porque 25 + 144 = 169 y √169 = 13." },
  },
  {
    id: "newton",
    title: "Las leyes de Newton",
    keywords: ["newton", "inercia", "accion y reaccion", "fuerza", "f m a", "fuerza masa aceleracion"],
    simple: "1. **Inercia**: las cosas siguen como están (quietas o moviéndose recto) si nada las empuja.\n2. **F = m·a**: cuanto más fuerte empujas, más acelera; cuanto más pesa, menos acelera.\n3. **Acción y reacción**: si empujas algo, ese algo te empuja a ti igual de fuerte.",
    detail: "1. **Primera ley (inercia)**: si la fuerza neta sobre un cuerpo es cero, su velocidad es constante (puede ser cero).\n2. **Segunda ley**: la aceleración es proporcional a la fuerza neta e inversa a la masa: **ΣF = m·a** (F en newtons, m en kg, a en m/s²).\n3. **Tercera ley**: las fuerzas aparecen en pares iguales y opuestos que actúan **sobre cuerpos distintos**, por eso no se anulan entre sí.",
    example: "Empujas un carrito de 10 kg con 20 N netos: a = 20 / 10 = **2 m/s²**. Un cohete avanza porque expulsa gases hacia atrás y los gases lo empujan hacia delante (tercera ley).",
    check: { q: "¿Qué aceleración tiene una masa de 5 kg si la fuerza neta es 15 N?", a: "a = F/m = 15/5 = 3 m/s²." },
  },
  {
    id: "celula",
    title: "La célula",
    keywords: ["celula", "organulo", "mitocondria", "nucleo celular", "procariota", "eucariota"],
    simple: "La célula es la **pieza más pequeña de un ser vivo**, como un ladrillo de un edificio. Tiene una **membrana** que la envuelve, un **citoplasma** (el interior) y, en la mayoría, un **núcleo** donde se guarda el ADN.",
    detail: "Tipos:\n- **Procariotas** (bacterias): sin núcleo definido.\n- **Eucariotas** (animales, plantas, hongos): con núcleo y orgánulos.\n\nOrgánulos clave: **mitocondria** (energía/ATP), **ribosomas** (proteínas), **retículo endoplasmático** y **Golgi** (fabricar y empaquetar), **lisosomas** (digestión). Las vegetales además tienen **pared celular** y **cloroplastos**.",
    example: "Una célula muscular tiene muchísimas mitocondrias porque necesita mucha energía para contraerse.",
    check: { q: "¿Qué orgánulo produce energía en la célula?", a: "La mitocondria." },
  },
  {
    id: "derivada",
    title: "La derivada",
    keywords: ["derivada", "derivar", "tasa de cambio", "pendiente de la tangente"],
    simple: "La derivada mide **lo rápido que cambia algo**. Si una función te dice dónde está un coche en cada momento, su derivada te dice **a qué velocidad** va en cada momento.",
    detail: "Geométricamente, f'(a) es la **pendiente de la recta tangente** a la gráfica en x = a. Se define como límite:\n\n**f'(x) = lím(h→0) [f(x+h) − f(x)] / h**\n\nReglas básicas: (xⁿ)' = n·xⁿ⁻¹ · (k)' = 0 · (f+g)' = f' + g' · (f·g)' = f'g + fg'.",
    example: "f(x) = 3x² + 2x → f'(x) = 6x + 2. En x = 1 la pendiente es 8.",
    check: { q: "¿Cuál es la derivada de x³?", a: "3x²." },
  },
  {
    id: "revolucion-francesa",
    title: "La Revolución Francesa",
    keywords: ["revolucion francesa", "bastilla", "robespierre", "antiguo regimen"],
    simple: "En 1789 el pueblo francés se rebeló contra un sistema injusto en el que el rey tenía todo el poder y los nobles y el clero no pagaban impuestos. Querían **libertad, igualdad y fraternidad**.",
    detail: "**Causas**: crisis económica y deuda, malas cosechas, sociedad estamental con privilegios e ideas de la Ilustración.\n**Etapas**: monarquía constitucional (1789-92) → república y **Terror** de Robespierre (1793-94) → **Directorio** (1795-99) → golpe de **Napoleón** (1799).\n**Consecuencias**: fin del Antiguo Régimen, Declaración de los Derechos del Hombre, difusión del liberalismo y la soberanía nacional.",
    example: "La toma de la Bastilla (14 de julio de 1789) es hoy la fiesta nacional de Francia.",
    check: { q: "¿Qué documento de 1789 proclamó la igualdad ante la ley?", a: "La Declaración de los Derechos del Hombre y del Ciudadano." },
  },
  {
    id: "sintaxis-sujeto",
    title: "Cómo encontrar el sujeto",
    keywords: ["sujeto", "predicado", "analisis sintactico", "sintaxis"],
    simple: "El **sujeto** es quien hace la acción (o de quien se habla). Truco: cambia el verbo de singular a plural; la palabra que también tiene que cambiar es el sujeto.",
    detail: "El sujeto **concuerda en número y persona con el verbo**. Prueba de concordancia: «El perro ladra» → «Los perros ladran»: cambia «el perro», así que es el sujeto. El resto es el **predicado** (verbo + complementos). Puede haber **sujeto omitido** («Comimos pronto» → nosotros) y oraciones **impersonales** sin sujeto («Llueve»).",
    example: "«A María le gustan las fresas»: el sujeto NO es María, sino **las fresas** (gustan concuerda con fresas).",
    check: { q: "¿Cuál es el sujeto de «Me duelen las piernas»?", a: "«Las piernas» (duelen concuerda con piernas)." },
  },
  {
    id: "ecuaciones",
    title: "Cómo resolver ecuaciones",
    keywords: ["ecuacion", "despejar", "incognita"],
    simple: "Una ecuación es como una **balanza equilibrada**: lo que haces a un lado tienes que hacerlo al otro. El objetivo es dejar la **x sola**.",
    detail: "**Primer grado**: agrupa términos con x en un lado y números en el otro, y divide entre el coeficiente.\n**Segundo grado** (ax² + bx + c = 0): usa la fórmula **x = [−b ± √(b² − 4ac)] / 2a**. El discriminante Δ = b² − 4ac indica cuántas soluciones hay: Δ > 0 dos, Δ = 0 una, Δ < 0 ninguna real.\n\n💡 Escríbeme una ecuación (por ejemplo `3x + 5 = 20` o `x^2 - 5x + 6 = 0`) y te la resuelvo paso a paso.",
    example: "2x + 3 = 11 → 2x = 8 → x = 4. Comprobación: 2·4 + 3 = 11 ✔",
    check: { q: "Resuelve 5x − 2 = 13", a: "5x = 15 → x = 3." },
  },
];

// ── Álgebra: polinomios de grado ≤ 2 en x ───────────────────────────────
type Poly = [number, number, number]; // c0 + c1·x + c2·x²

function parseSide(src: string): Poly | null {
  const s = src.replace(/\s+/g, "").replace(/−/g, "-").replace(/·|\*/g, "").replace(/²/g, "^2").replace(/,/g, ".");
  if (!s || /[^0-9x^.+\-]/.test(s)) return null;
  const terms = s.match(/[+-]?[^+-]+/g);
  if (!terms) return null;
  const p: Poly = [0, 0, 0];
  for (const t of terms) {
    const m = t.match(/^([+-]?)(\d*\.?\d*)(x(?:\^([12]))?)?$/);
    if (!m) return null;
    const sign = m[1] === "-" ? -1 : 1;
    const hasX = !!m[3];
    const coefStr = m[2];
    if (!hasX && !coefStr) return null;
    const coef = coefStr === "" ? 1 : Number(coefStr);
    if (Number.isNaN(coef)) return null;
    const deg = hasX ? Number(m[4] ?? 1) : 0;
    p[deg as 0 | 1 | 2] += sign * coef;
  }
  return p;
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000));

function polyStr(p: Poly): string {
  const parts: string[] = [];
  if (p[2]) parts.push(`${p[2] === 1 ? "" : p[2] === -1 ? "-" : fmt(p[2])}x²`);
  if (p[1]) parts.push(`${p[1] === 1 ? "" : p[1] === -1 ? "-" : fmt(p[1])}x`);
  if (p[0] || !parts.length) parts.push(fmt(p[0]));
  return parts.join(" + ").replace(/\+ -/g, "− ");
}

export function solveEquation(input: string): string | null {
  const m = input.match(/([0-9x²^+\-−.,·*\s]+)=([0-9x²^+\-−.,·*\s]+)/i);
  if (!m || !/x/i.test(m[0])) return null;
  const L = parseSide(m[1].toLowerCase());
  const R = parseSide(m[2].toLowerCase());
  if (!L || !R) return null;
  const P: Poly = [L[0] - R[0], L[1] - R[1], L[2] - R[2]];
  const eq = `${m[1].trim()} = ${m[2].trim()}`;
  const steps: string[] = [`**Ecuación:** \`${eq}\``];

  if (P[2] === 0) {
    if (P[1] === 0) return `${steps[0]}\n\nAl simplificar, la x desaparece: ${P[0] === 0 ? "la igualdad se cumple siempre (**infinitas soluciones**)." : "queda una igualdad falsa (**no tiene solución**)."}`;
    steps.push(`**Paso 1 — Agrupa:** pasa los términos con x a la izquierda y los números a la derecha (lo que suma pasa restando y viceversa):\n\n\`${fmt(P[1])}x = ${fmt(-P[0])}\``);
    const x = -P[0] / P[1];
    steps.push(`**Paso 2 — Despeja:** divide ambos lados entre ${fmt(P[1])}:\n\n\`x = ${fmt(-P[0])} / ${fmt(P[1])} = ${fmt(x)}\``);
    steps.push(`**Paso 3 — Comprueba:** sustituye x = ${fmt(x)} en la ecuación original: el lado izquierdo vale ${fmt(L[0] + L[1] * x + L[2] * x * x)} y el derecho ${fmt(R[0] + R[1] * x + R[2] * x * x)} ✔`);
    steps.push(`✅ **Solución: x = ${fmt(x)}**\n\n¿Quieres intentar tú una parecida? Prueba con \`${fmt(P[1] + 1)}x ${P[0] >= 0 ? "+" : "−"} ${Math.abs(P[0])} = ${fmt((P[1] + 1) * 2 + P[0])}\` y dime qué te sale.`);
    return steps.join("\n\n");
  }

  const [c, b, a] = P;
  steps.push(`**Paso 1 — Forma general** ax² + bx + c = 0:\n\n\`${polyStr(P)} = 0\` → a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}`);
  const D = b * b - 4 * a * c;
  steps.push(`**Paso 2 — Discriminante:** Δ = b² − 4ac = (${fmt(b)})² − 4·(${fmt(a)})·(${fmt(c)}) = **${fmt(D)}**`);
  if (D < 0) {
    steps.push("Como Δ < 0, la ecuación **no tiene soluciones reales** (la parábola no corta al eje X).");
    return steps.join("\n\n");
  }
  const r1 = (-b + Math.sqrt(D)) / (2 * a);
  const r2 = (-b - Math.sqrt(D)) / (2 * a);
  steps.push(`**Paso 3 — Fórmula:** x = [−b ± √Δ] / 2a = [${fmt(-b)} ± √${fmt(D)}] / ${fmt(2 * a)}`);
  steps.push(D === 0 ? `✅ **Solución doble: x = ${fmt(r1)}**` : `✅ **Soluciones: x₁ = ${fmt(r1)} y x₂ = ${fmt(r2)}**`);
  steps.push(`**Comprueba:** sustituye cada valor en \`${polyStr(P)}\` y verás que da 0. Pista: la suma de soluciones es −b/a = ${fmt(-b / a)} y el producto c/a = ${fmt(c / a)}.`);
  return steps.join("\n\n");
}

/** Evalúa expresiones aritméticas sencillas sin usar eval. */
export function evaluateArithmetic(input: string): string | null {
  const expr = input.replace(/^(cu[aá]nto es|calcula|resuelve|cuanto da)\s*/i, "").replace(/[?¿=]/g, "").replace(/×|·/g, "*").replace(/÷|:/g, "/").replace(/,/g, ".").trim();
  if (!/^[\d\s+\-*/().^]+$/.test(expr) || !/\d\s*[+\-*/^]\s*\d/.test(expr)) return null;
  let i = 0;
  const src = expr.replace(/\s+/g, "");
  const peek = () => src[i];
  const num = (): number => {
    if (peek() === "(") { i++; const v = add(); i++; return v; }
    if (peek() === "-") { i++; return -num(); }
    const m = src.slice(i).match(/^\d+(\.\d+)?/);
    if (!m) throw new Error("bad");
    i += m[0].length;
    return Number(m[0]);
  };
  const pow = (): number => { let v = num(); while (peek() === "^") { i++; v = Math.pow(v, num()); } return v; };
  const mul = (): number => { let v = pow(); while (peek() === "*" || peek() === "/") { const op = src[i++]; const r = pow(); v = op === "*" ? v * r : v / r; } return v; };
  const add = (): number => { let v = mul(); while (peek() === "+" || peek() === "-") { const op = src[i++]; const r = mul(); v = op === "+" ? v + r : v - r; } return v; };
  try {
    const v = add();
    if (i !== src.length || !Number.isFinite(v)) return null;
    return `\`${expr}\` = **${fmt(v)}**\n\nRecuerda el orden de las operaciones: **paréntesis → potencias → multiplicaciones y divisiones → sumas y restas** (de izquierda a derecha).`;
  } catch {
    return null;
  }
}

function findTopic(text: string): Topic | undefined {
  const n = normalize(text);
  return TOPICS.find((t) => t.keywords.some((k) => n.includes(k)));
}

function explain(t: Topic, level: ExplanationLevel): string {
  const parts = [`## ${t.title}`];
  if (level === "basico") parts.push(t.simple, `**Ejemplo:** ${t.example}`);
  else if (level === "intermedio") parts.push(t.simple, t.detail, `**Ejemplo:** ${t.example}`);
  else parts.push(t.detail, `**Ejemplo:** ${t.example}`);
  parts.push(`---\n🧠 **Comprueba si lo has entendido:** ${t.check.q}\n\n_Escríbeme tu respuesta y te digo si es correcta, o pídeme «más fácil», «otro ejemplo» o «examíname»._`);
  return parts.join("\n\n");
}

export function demoTutorReply(history: ChatMessage[], level: ExplanationLevel): string {
  const last = history[history.length - 1]?.content ?? "";
  const n = normalize(last);
  const prevTopic = [...history].reverse().slice(1).map((m) => findTopic(m.content)).find(Boolean);

  const eq = solveEquation(last);
  if (eq) return eq;
  const arith = evaluateArithmetic(last);
  if (arith) return arith;

  const topic = findTopic(last);
  if (topic) return explain(topic, level);

  if (prevTopic) {
    if (/(mas facil|no lo entiendo|no entiendo|simple|sencill)/.test(n)) return `Vale, vamos más despacio:\n\n${prevTopic.simple}\n\n**Piensa en esto:** ${prevTopic.example}`;
    if (/(ejemplo|otro caso)/.test(n)) return `**Otro ejemplo:** ${prevTopic.example}\n\n¿Te animas a explicarme con tus palabras por qué funciona?`;
    if (/(examina|preguntame|pregunta|ponme a prueba)/.test(n)) return `🧠 ${prevTopic.check.q}`;
    if (/(profundiza|mas detalle|avanzado)/.test(n)) return prevTopic.detail;
    // Probablemente sea la respuesta a la pregunta de comprobación
    const answerWords = normalize(prevTopic.check.a).split(" ").filter((w) => w.length > 2);
    const hits = answerWords.filter((w) => n.includes(w)).length;
    if (n.length > 0 && answerWords.length) {
      const ratio = hits / answerWords.length;
      if (ratio >= 0.5) return `✅ **¡Correcto!** ${prevTopic.check.a}\n\n¿Seguimos con otro tema o quieres que profundice más?`;
      return `🤔 No del todo. La respuesta es: **${prevTopic.check.a}**\n\n¿Por qué? ${prevTopic.simple}\n\n¿Lo intentamos con otro ejemplo?`;
    }
  }

  if (/^(hola|buenas|hey|que tal)/.test(n)) {
    return "¡Hola! 👋 Soy tu profesor de STUDYVERSE.\n\nAhora mismo funciono en **modo demostración** (sin IA conectada), así que puedo:\n- Resolver **ecuaciones** paso a paso: escribe por ejemplo `2x + 3 = 11` o `x^2 - 5x + 6 = 0`.\n- Hacer **operaciones**: `(3 + 4) * 2^3`.\n- Explicarte estos temas: " + TOPICS.map((t) => `**${t.title}**`).join(", ") + ".\n\n¿Por dónde empezamos?";
  }

  return [
    "🔌 **Estoy en modo demostración**, así que no puedo responder a preguntas abiertas sobre cualquier tema.",
    "Esto es lo que sí puedo hacer ahora mismo:",
    "- Resolver ecuaciones de 1.er y 2.º grado paso a paso (`3x - 7 = 2x + 5`).",
    "- Calcular operaciones (`15 * (4 + 2) / 3`).",
    `- Explicar: ${TOPICS.map((t) => t.title).join(" · ")}.`,
    "Para tener un profesor completo que responda **cualquier pregunta de cualquier asignatura**, analice tus apuntes, PDFs e imágenes y te corrija ejercicios, hay que conectar una API de IA (ver **Perfil → Conexiones** o el archivo `README.md`).",
  ].join("\n\n");
}

export const DEMO_TOPICS = TOPICS.map((t) => t.title);
