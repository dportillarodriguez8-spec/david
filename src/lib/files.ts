"use client";

import { withBase } from "./utils";

import type { Attachment } from "./types";
import { fileToBase64 } from "./utils";

/**
 * Lectura de archivos subidos por el estudiante.
 * - PDF: con IA se envía el PDF completo (la IA ve texto, tablas e imágenes);
 *   sin IA se extrae el texto en el navegador con pdf.js.
 * - Imágenes: se envían a la IA (visión). Sin IA no se pueden leer.
 * - Texto (.txt, .md): se lee directamente.
 */

export const ACCEPTED = ".pdf,.txt,.md,.png,.jpg,.jpeg,.webp,.gif";

export function fileKind(file: File): Attachment["kind"] | null {
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) return "pdf";
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("text/") || /\.(txt|md|markdown)$/i.test(file.name)) return "text";
  return null;
}

export async function fileToAttachment(file: File, maxMb = 10): Promise<Attachment> {
  const kind = fileKind(file);
  if (!kind) throw new Error(`Formato no admitido: ${file.name}. Usa PDF, imágenes o texto.`);
  if (file.size > maxMb * 1024 * 1024) throw new Error(`«${file.name}» supera los ${maxMb} MB.`);
  if (kind === "text") return { name: file.name, kind, mediaType: "text/plain", data: await file.text() };
  return { name: file.name, kind, mediaType: kind === "pdf" ? "application/pdf" : file.type, data: await fileToBase64(file) };
}

/** Extrae texto de un PDF en el navegador (modo sin IA). */
export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = withBase("/pdf.worker.min.mjs");
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 150); i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let lastY: number | null = null;
    let text = "";
    for (const item of content.items) {
      if (!("str" in item)) continue;
      const y = item.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) text += "\n";
      text += item.str;
      lastY = y;
    }
    pages.push(text);
  }
  const all = pages.join("\n\n").trim();
  if (all.length < 20) throw new Error("No se ha encontrado texto en el PDF (¿es un escaneo?). Para leer escaneos e imágenes hace falta la IA.");
  return all;
}

/**
 * Prepara un archivo para enviarlo a la IA. Si el proveedor no lee PDF
 * directamente (Groq, Gemini…), se envía el texto extraído en el navegador.
 */
export async function fileForAI(file: File, pdfInput: boolean, maxMb = 10): Promise<Attachment> {
  const att = await fileToAttachment(file, maxMb);
  if (att.kind !== "pdf" || pdfInput) return att;
  return { name: file.name, kind: "text", mediaType: "text/plain", data: await extractPdfText(file) };
}
