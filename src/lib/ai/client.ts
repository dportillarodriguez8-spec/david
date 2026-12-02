"use client";

import { withBase } from "@/lib/utils";

import { create } from "zustand";
import type { Attachment } from "../types";
import { getSupabase } from "../supabase/client";

/** Estado de las integraciones del servidor (IA / Supabase). */
interface StatusState {
  loaded: boolean;
  ai: boolean;
  model: string | null;
  provider: string | null;
  pdfInput: boolean;
  supabase: boolean;
  requireAuthForAI: boolean;
  load: () => Promise<void>;
}

export const useStatus = create<StatusState>((set, get) => ({
  loaded: false,
  ai: false,
  model: null,
  provider: null,
  pdfInput: false,
  supabase: false,
  requireAuthForAI: false,
  load: async () => {
    if (get().loaded) return;
    // Versión estática (GitHub Pages): no hay servidor, funciona en modo demostración.
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "1") return set({ loaded: true });
    try {
      const r = await fetch(withBase("/api/status"), { cache: "no-store" });
      const j = await r.json();
      set({ loaded: true, ai: !!j.ai, model: j.model, provider: j.provider ?? null, pdfInput: !!j.pdfInput, supabase: !!j.supabase, requireAuthForAI: !!j.requireAuthForAI });
    } catch {
      set({ loaded: true });
    }
  },
}));

async function authHeaders(): Promise<Record<string, string>> {
  const sb = getSupabase();
  if (!sb) return {};
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class ClientAIError extends Error {
  constructor(message: string, public demo = false) {
    super(message);
  }
}

/** Llama a una tarea estructurada de IA. Lanza ClientAIError con un mensaje legible. */
export async function aiGenerate<T>(payload: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(withBase("/api/ai/generate"), {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ClientAIError("No hay conexión con el servidor. Revisa tu conexión a Internet.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ClientAIError(data.error || `Error ${res.status}`, !!data.demo);
  return data as T;
}

/** Chat en streaming. Llama a onDelta con cada fragmento de texto. */
export async function aiChatStream(
  payload: { messages: { role: "user" | "assistant"; content: string }[]; attachments?: Attachment[]; context?: Record<string, string | undefined> },
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  let res: Response;
  try {
    res = await fetch(withBase("/api/ai/chat"), {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ClientAIError("No hay conexión con el servidor.");
  }
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    throw new ClientAIError(data.error || `Error ${res.status}`, !!data.demo);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    full += decoder.decode(value, { stream: true });
    const errIdx = full.indexOf("[[ERROR]]");
    if (errIdx >= 0) {
      const msg = full.slice(errIdx + 9);
      full = full.slice(0, errIdx).trimEnd();
      onDelta(full);
      throw new ClientAIError(msg || "Error en la respuesta de la IA.");
    }
    onDelta(full);
  }
  return full;
}

export const MAX_FILE_MB = 10;
