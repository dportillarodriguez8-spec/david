import type { SummaryResult } from "../types";

/**
 * Resumidor LOCAL (sin IA, se ejecuta en el navegador).
 * Usa técnicas clásicas de resumen extractivo:
 *  - puntuación de frases por frecuencia de palabras relevantes,
 *  - detección de títulos para separar apartados,
 *  - expresiones regulares para definiciones, fechas y fórmulas.
 * Es útil y funciona sin conexión, pero un modelo de IA entiende el texto
 * mucho mejor: con IA configurada se usa automáticamente.
 */

const STOP = new Set(
  "a al algo algunas algunos ante antes como con contra cual cuando de del desde donde durante e el ella ellas ellos en entre era eran es esa esas ese eso esos esta estaba estado estan estar este esto estos fue fueron ha habia han hasta hay la las le les lo los mas me mi mucho muy nada ni no nos o otra otras otro otros para pero poco por porque que quien se ser si sido sin sobre son su sus tambien tanto te tiene tienen todo todos tu un una unas uno unos y ya the of and to in is are cada puede pueden asi segun tras mediante".split(" "),
);

const MONTHS = "enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡0-9])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25 && s.length < 400);
}

function isHeading(line: string): boolean {
  const l = line.trim();
  if (!l || l.length > 80) return false;
  if (/^#{1,4}\s/.test(l)) return true;
  if (/^(\d+(\.\d+)*[.)]|[IVX]+\.)\s+\S/.test(l) && !/[.;:]$/.test(l) && l.split(" ").length <= 10) return true;
  if (l === l.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(l) && l.split(" ").length <= 8) return true;
  if (/^(tema|unidad|cap[ií]tulo|bloque|apartado)\b/i.test(l)) return true;
  return false;
}

const cleanHeading = (h: string) =>
  h.replace(/^#{1,4}\s*/, "").replace(/^(\d+(\.\d+)*[.)]|[IVX]+\.)\s*/, "").replace(/[:.]$/, "").trim().replace(/^./, (c) => c.toUpperCase()).replace(/^([A-ZÁÉÍÓÚÑ\s]+)$/, (m) => m.charAt(0) + m.slice(1).toLowerCase());

function wordFreq(text: string): Map<string, number> {
  const freq = new Map<string, number>();
  for (const w of norm(text).match(/[a-zñ]{4,}/g) ?? []) {
    if (STOP.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return freq;
}

function scoreSentence(s: string, freq: Map<string, number>, index: number): number {
  const words = norm(s).match(/[a-zñ]{4,}/g) ?? [];
  if (!words.length) return 0;
  const base = words.reduce((n, w) => n + (freq.get(w) ?? 0), 0) / Math.sqrt(words.length);
  const positionBoost = index === 0 ? 1.4 : index < 3 ? 1.15 : 1;
  const defBoost = /\b(es|son|se define|se denomina|consiste)\b/i.test(s) ? 1.25 : 1;
  return base * positionBoost * defBoost;
}

function topSentences(text: string, n: number): string[] {
  const sents = sentences(text);
  const freq = wordFreq(text);
  return sents
    .map((s, i) => ({ s, i, score: scoreSentence(s, freq, i) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s);
}

export function extractDefinitions(text: string, max = 12): { term: string; definition: string }[] {
  const out: { term: string; definition: string }[] = [];
  const seen = new Set<string>();
  const push = (term: string, def: string) => {
    term = term.replace(/^(el|la|los|las|un|una)\s+/i, "").trim();
    def = def.trim().replace(/\s+/g, " ");
    const key = norm(term);
    if (term.length < 3 || term.length > 50 || def.length < 12 || seen.has(key) || term.split(" ").length > 6) return;
    seen.add(key);
    out.push({ term: term.charAt(0).toUpperCase() + term.slice(1), definition: def.charAt(0).toUpperCase() + def.slice(1).replace(/[.;]?$/, ".") });
  };
  // "Término: definición" en líneas
  for (const line of text.split(/\n/)) {
    const m = line.match(/^\s*[-•*]?\s*([A-ZÁÉÍÓÚÑa-záéíóúñ][\wÁÉÍÓÚÑáéíóúñ\s()-]{2,45}):\s+(.{12,300})$/);
    if (m && !/^(nota|ejemplo|tema|unidad|fecha)/i.test(m[1])) push(m[1], m[2]);
  }
  // "X es/son ..." , "se denomina X a ..." , "X se define como ..."
  for (const s of sentences(text)) {
    let m = s.match(/^(?:El|La|Los|Las|Un|Una)?\s*([A-ZÁÉÍÓÚÑa-záéíóúñ][\wáéíóúñ\s-]{2,40}?)\s+(?:es|son)\s+(?:un|una|el|la|los|las|aquel|aquella|el conjunto)\s+(.{12,250})$/);
    if (m) push(m[1], s);
    m = s.match(/([A-ZÁÉÍÓÚÑa-záéíóúñ][\wáéíóúñ\s-]{2,40}?)\s+se (?:define|entiende) como\s+(.{12,250})$/i);
    if (m) push(m[1], m[2]);
    m = s.match(/se (?:denomina|llama|conoce como)\s+([\wáéíóúñ\s-]{3,40}?)\s+a(?:l| la| los| las)?\s+(.{12,250})$/i);
    if (m) push(m[1], m[2]);
    if (out.length >= max) break;
  }
  return out.slice(0, max);
}

export function extractDates(text: string, max = 12): { date: string; event: string }[] {
  const out: { date: string; event: string }[] = [];
  const seen = new Set<string>();
  const re = new RegExp(`\\b(\\d{1,2} de (?:${MONTHS})(?: de \\d{3,4})?|(?:${MONTHS}) de \\d{3,4}|siglo [IVXLC]+(?: (?:a|d)\\. ?C\\.)?|\\d{3,4}(?:\\s?(?:a|d)\\. ?C\\.)?)\\b`, "gi");
  for (const s of sentences(text)) {
    for (const m of s.matchAll(re)) {
      const date = m[1];
      if (/^\d{3,4}$/.test(date)) {
        const n = Number(date);
        if (n < 400 || n > 2100) continue; // descarta cantidades que no son años
      }
      const key = norm(date);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ date, event: s.length > 180 ? s.slice(0, 177) + "…" : s });
      if (out.length >= max) return out;
    }
  }
  return out;
}

export function extractFormulas(text: string, max = 10): { formula: string; meaning: string }[] {
  const out: { formula: string; meaning: string }[] = [];
  const seen = new Set<string>();
  for (const line of text.split(/\n|(?<=\.)\s/)) {
    const l = line.trim();
    const m = l.match(/([A-Za-zα-ωΑ-ΩΔ][\w²³ₐ-ₜ()+\-*/^·.,\s√π]{0,40}\s?=\s?[\w²³()+\-*/^·.,\s√π]{1,60})/);
    if (!m) continue;
    const f = m[1].trim().replace(/[.,]$/, "");
    if (!/[a-zA-Zα-ωΔ]/.test(f) || f.length < 3 || seen.has(f)) continue;
    seen.add(f);
    const meaning = l.replace(m[1], "").replace(/^[\s,:;-]+|[\s,:;-]+$/g, "");
    out.push({ formula: f, meaning: meaning.length > 5 ? meaning : "Fórmula encontrada en el texto." });
    if (out.length >= max) break;
  }
  return out;
}

interface RawSection {
  heading: string;
  body: string;
}

function splitSections(text: string): RawSection[] {
  const lines = text.split(/\n/);
  const sections: RawSection[] = [];
  let current: RawSection = { heading: "", body: "" };
  for (const line of lines) {
    if (isHeading(line)) {
      if (current.body.trim()) sections.push(current);
      current = { heading: cleanHeading(line), body: "" };
    } else current.body += line + "\n";
  }
  if (current.body.trim()) sections.push(current);

  // Sin títulos: agrupa párrafos en bloques
  if (sections.length <= 1) {
    const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 40);
    const groups = Math.min(5, Math.max(1, Math.ceil(paras.length / 2)));
    const size = Math.ceil(paras.length / groups) || 1;
    const out: RawSection[] = [];
    for (let i = 0; i < paras.length; i += size) out.push({ heading: "", body: paras.slice(i, i + size).join("\n\n") });
    return out.length ? out : [{ heading: "", body: text }];
  }
  return sections;
}

function autoHeading(body: string, i: number): string {
  const freq = [...wordFreq(body).entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w]) => w);
  return freq.length ? `${i + 1}. ${freq.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" y ")}` : `Parte ${i + 1}`;
}

export function summarizeLocally(text: string, title?: string): SummaryResult {
  const clean = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
  if (clean.length < 80) throw new Error("El texto es demasiado corto para resumirlo (mínimo unas 80 letras).");

  const raw = splitSections(clean);
  const sections = raw.slice(0, 8).map((s, i) => ({
    heading: s.heading || autoHeading(s.body, i),
    points: topSentences(s.body, Math.min(4, Math.max(2, Math.round(sentences(s.body).length / 4)))),
  })).filter((s) => s.points.length);

  const keyConcepts = extractDefinitions(clean);
  const dates = extractDates(clean);
  const formulas = extractFormulas(clean);
  const overview = topSentences(clean, 2).join(" ");

  const docTitle = title || raw.find((s) => s.heading)?.heading || clean.split(/[.\n]/)[0].slice(0, 60);
  const outline = [docTitle, ...sections.flatMap((s) => [`  ${s.heading.replace(/^\d+\.\s*/, "")}`, ...s.points.slice(0, 2).map((p) => `    ${p.split(/[,:;]/)[0].slice(0, 70)}`)])];

  const questions = [
    ...keyConcepts.slice(0, 4).map((k) => ({ question: `¿Qué es ${k.term.toLowerCase().startsWith("el ") ? k.term : k.term}?`, answer: k.definition })),
    ...dates.slice(0, 3).map((d) => ({ question: `¿Qué ocurrió en ${d.date}?`, answer: d.event })),
    ...sections.slice(0, 3).map((s) => ({ question: `Explica con tus palabras: «${s.heading.replace(/^\d+\.\s*/, "")}».`, answer: s.points.join(" ") })),
  ].slice(0, 8);

  return { title: docTitle, overview, sections, keyConcepts, dates, formulas, outline, questions };
}

/** Flashcards a partir de apuntes, sin IA. */
export function flashcardsLocally(text: string, max = 20): { front: string; back: string }[] {
  const defs = extractDefinitions(text, max).map((d) => ({ front: `¿Qué es ${d.term}?`, back: d.definition }));
  const dates = extractDates(text, 8).map((d) => ({ front: `¿Qué ocurrió en ${d.date}?`, back: d.event }));
  const formulas = extractFormulas(text, 6).map((f) => ({ front: `Fórmula: ${f.meaning.slice(0, 80)}`, back: f.formula }));
  return [...defs, ...dates, ...formulas].slice(0, max);
}
