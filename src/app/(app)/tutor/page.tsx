"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bot, Check, Copy, FileText, ImageIcon, MessageSquarePlus, Paperclip, RotateCcw, Send, Sparkles, Square, Trash2, X, History } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { aiChatStream, ClientAIError, MAX_FILE_MB, useStatus } from "@/lib/ai/client";
import { demoTutorReply, DEMO_TOPICS } from "@/lib/local/tutorDemo";
import { ACCEPTED, extractPdfText, fileToAttachment } from "@/lib/files";
import type { Attachment, ChatMessage, ExplanationLevel } from "@/lib/types";
import { cn, uid } from "@/lib/utils";
import { LEVEL_LABEL } from "@/lib/constants";
import { Badge, Button, LoadingBlock, Modal } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { toast } from "@/components/toast";

const SUGGESTIONS = [
  "Explícame la fotosíntesis como si tuviera 12 años",
  "Resuelve paso a paso: x^2 - 5x + 6 = 0",
  "¿Cuál es la diferencia entre mitosis y meiosis?",
  "Hazme 3 preguntas sobre la Revolución Francesa y corrígeme",
  "Dame una pista (no la solución) para despejar x en 3x + 7 = 22",
  "¿Por qué el cielo es azul?",
];

const FOLLOW_UPS = ["Explícalo más fácil", "Ponme otro ejemplo", "Examíname sobre esto", "Profundiza más"];

function TutorInner() {
  const params = useSearchParams();
  const status = useStatus();
  const { profile, threads, createThread, appendMessage, updateMessage, deleteThread } = useStore();
  const [activeId, setActiveId] = useState<string | null>(threads[0]?.id ?? null);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [busy, setBusy] = useState(false);
  const [level, setLevel] = useState<ExplanationLevel>(profile?.level ?? "intermedio");
  const [subject, setSubject] = useState<string>(params.get("subject") ?? "");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const thread = threads.find((t) => t.id === activeId) ?? null;
  const messages = useMemo(() => thread?.messages ?? [], [thread]);

  // Pregunta precargada desde otras pantallas (?q=)
  useEffect(() => {
    const q = params.get("q");
    if (q) setInput(q);
  }, [params]);

  const lastContent = messages.at(-1)?.content;
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, lastContent]);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(200, el.scrollHeight) + "px";
  }, [input]);

  const addFiles = async (list: FileList | null) => {
    if (!list) return;
    for (const f of Array.from(list).slice(0, 5 - files.length)) {
      try {
        const att = await fileToAttachment(f, MAX_FILE_MB);
        if (!status.ai && att.kind === "pdf") {
          // Sin IA: extraemos el texto para poder al menos citarlo en la conversación
          const text = await extractPdfText(f);
          setFiles((p) => [...p, { name: f.name, kind: "text", mediaType: "text/plain", data: text }]);
        } else setFiles((p) => [...p, att]);
      } catch (e) {
        toast.error("No se pudo añadir el archivo", (e as Error).message);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const send = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if ((!text && !files.length) || busy) return;
    let tid = activeId && thread ? activeId : null;
    if (!tid) {
      tid = createThread(subject || undefined);
      setActiveId(tid);
    }
    const userMsg: ChatMessage = { id: uid("m"), role: "user", content: text, createdAt: new Date().toISOString(), attachments: files.map((f) => ({ name: f.name, kind: f.kind })) };
    appendMessage(tid, userMsg);
    const sentFiles = files;
    setInput("");
    setFiles([]);
    const history = [...(useStore.getState().threads.find((t) => t.id === tid)?.messages ?? [])];
    const botId = uid("m");
    appendMessage(tid, { id: botId, role: "assistant", content: "", createdAt: new Date().toISOString() });
    setBusy(true);

    if (!status.ai) {
      // Modo demostración: respuesta local
      await new Promise((r) => setTimeout(r, 450));
      let reply = demoTutorReply(history, level);
      if (sentFiles.length) {
        reply = `📎 He recibido **${sentFiles.map((f) => f.name).join(", ")}**. En modo demostración no puedo analizar documentos ni imágenes con IA, pero puedes usar el **Resumidor** (que funciona sin IA con PDFs de texto y apuntes) para obtener un resumen, conceptos clave y preguntas.\n\n` + (text ? reply : "");
      }
      updateMessage(tid, botId, { content: reply });
      setBusy(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await aiChatStream(
        {
          messages: history.map((m) => ({
            role: m.role,
            content: m.attachments?.length && !m.content ? `[Adjuntos: ${m.attachments.map((a) => a.name).join(", ")}]` : m.content,
          })),
          attachments: sentFiles.length ? sentFiles : undefined,
          context: { name: profile?.name, course: profile?.course, level, subject: subject || thread?.subject || undefined },
        },
        (full) => updateMessage(tid!, botId, { content: full }),
        controller.signal,
      );
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        const cur = useStore.getState().threads.find((t) => t.id === tid)?.messages.find((m) => m.id === botId);
        updateMessage(tid, botId, { content: (cur?.content || "") + "\n\n_(Respuesta detenida)_" });
      } else {
        const msg = e instanceof ClientAIError ? e.message : "Error inesperado.";
        updateMessage(tid, botId, { content: `⚠️ ${msg}`, error: true });
        toast.error("El profesor no pudo responder", msg);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const regenerate = () => {
    if (!thread || busy) return;
    const lastUser = [...thread.messages].reverse().find((m) => m.role === "user");
    if (lastUser) send(lastUser.content || "Continúa, por favor.");
  };

  const copy = async (m: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopied(m.id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error("No se pudo copiar");
    }
  };

  const newChat = () => {
    setActiveId(null);
    setHistoryOpen(false);
    setInput("");
    setFiles([]);
    textRef.current?.focus();
  };

  const ThreadList = (
    <div className="flex flex-col gap-1">
      {threads.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted">Aún no hay conversaciones.</p>}
      {threads.map((t) => (
        <div key={t.id} className={cn("group flex items-center gap-1 rounded-xl pr-1 transition", t.id === activeId ? "bg-primary/10" : "hover:bg-surface-2")}>
          <button
            className="min-w-0 flex-1 px-3 py-2 text-left"
            onClick={() => {
              setActiveId(t.id);
              setSubject(t.subject ?? "");
              setHistoryOpen(false);
            }}
          >
            <p className={cn("truncate text-sm", t.id === activeId ? "font-semibold text-fg" : "text-muted")}>{t.title}</p>
            <p className="text-[11px] text-muted">{t.subject || "General"} · {t.messages.length} mensajes</p>
          </button>
          <button
            onClick={() => {
              if (confirm("¿Eliminar esta conversación?")) {
                deleteThread(t.id);
                if (t.id === activeId) setActiveId(null);
              }
            }}
            className="rounded-lg p-1.5 text-muted opacity-100 hover:bg-danger/10 hover:text-danger sm:opacity-0 sm:group-hover:opacity-100"
            aria-label="Eliminar conversación"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-10.5rem)] gap-4 lg:h-[calc(100dvh-6.5rem)]">
      {/* Historial (escritorio) */}
      <aside className="card hidden w-64 shrink-0 flex-col p-3 md:flex">
        <Button onClick={newChat} className="mb-3 w-full">
          <MessageSquarePlus className="h-4 w-4" /> Nueva conversación
        </Button>
        <div className="flex-1 overflow-y-auto">{ThreadList}</div>
      </aside>

      <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title="Conversaciones">
        <Button onClick={newChat} className="mb-3 w-full">
          <MessageSquarePlus className="h-4 w-4" /> Nueva conversación
        </Button>
        {ThreadList}
      </Modal>

      {/* Chat */}
      <section className="card flex min-w-0 flex-1 flex-col overflow-hidden p-0">
        {/* Cabecera */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5 sm:px-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setHistoryOpen(true)} aria-label="Ver conversaciones">
            <History className="h-5 w-5" />
          </Button>
          <div className="gradient-brand flex h-9 w-9 items-center justify-center rounded-xl text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div className="mr-auto min-w-0">
            <p className="truncate text-sm font-semibold">{thread?.title ?? "Profesor IA"}</p>
            <p className="text-[11px] text-muted">{status.ai ? "Conectado · explica paso a paso" : "Modo demostración"}</p>
          </div>
<div className="flex w-full gap-2 sm:w-auto">
          <select className="input h-9 min-w-0 flex-1 py-1 text-xs sm:w-auto sm:flex-none" value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Asignatura">
            <option value="">General</option>
            {profile?.subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select className="input h-9 min-w-0 flex-1 py-1 text-xs sm:w-auto sm:flex-none" value={level} onChange={(e) => setLevel(e.target.value as ExplanationLevel)} aria-label="Nivel de explicación">
            {Object.keys(LEVEL_LABEL).map((k) => (
              <option key={k} value={k}>
                Nivel {k}
              </option>
            ))}
          </select>
          </div>
        </div>

        {/* Mensajes */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center py-6 text-center">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="gradient-brand mb-4 flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-glow">
                <Sparkles className="h-8 w-8" />
              </motion.div>
              <h2 className="font-display text-2xl font-bold">¿Qué quieres aprender hoy?</h2>
              <p className="mt-1 text-sm text-muted">Pregunta cualquier duda, pega un ejercicio o adjunta tus apuntes (PDF o foto). Te lo explico paso a paso y comprobamos que lo entiendes.</p>
              {!status.ai && status.loaded && (
                <div className="mt-4 rounded-xl border border-warning/30 bg-warning/10 p-3 text-left text-xs text-fg">
                  <strong>Modo demostración:</strong> sin API de IA, el profesor resuelve ecuaciones y operaciones paso a paso y explica estos temas: {DEMO_TOPICS.join(", ")}. Configura la IA para preguntas libres.
                </div>
              )}
              <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-xl border border-border bg-surface-2/50 p-3 text-left text-sm transition hover:border-primary/40 hover:bg-primary/5">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-5">
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-3", m.role === "user" && "justify-end")}>
                    {m.role === "assistant" && (
                      <div className="gradient-brand mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    <div className={cn("min-w-0", m.role === "user" ? "max-w-[85%]" : "flex-1")}>
                      {m.role === "user" ? (
                        <div className="rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-[15px] text-white">
                          {m.attachments?.length ? (
                            <div className="mb-1.5 flex flex-wrap gap-1">
                              {m.attachments.map((a) => (
                                <span key={a.name} className="inline-flex items-center gap-1 rounded-md bg-white/20 px-1.5 py-0.5 text-[11px]">
                                  {a.kind === "image" ? <ImageIcon className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                                  {a.name}
                                </span>
                              ))}
                            </div>
                          ) : null}
                          <p className="whitespace-pre-wrap">{m.content}</p>
                        </div>
                      ) : (
                        <div className={cn("rounded-2xl rounded-tl-md", m.error && "border border-danger/30 bg-danger/5 px-3 py-2")}>
                          {m.content ? (
                            <Markdown>{m.content}</Markdown>
                          ) : (
                            <div className="flex gap-1 py-3">
                              {[0, 1, 2].map((d) => (
                                <motion.span key={d} className="h-2 w-2 rounded-full bg-primary" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: d * 0.2 }} />
                              ))}
                            </div>
                          )}
                          {m.content && !(busy && i === messages.length - 1) && (
                            <div className="mt-2 flex flex-wrap items-center gap-1">
                              <Button size="sm" variant="ghost" onClick={() => copy(m)} aria-label="Copiar respuesta">
                                {copied === m.id ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                              </Button>
                              {i === messages.length - 1 && (
                                <>
                                  <Button size="sm" variant="ghost" onClick={regenerate} aria-label="Regenerar respuesta">
                                    <RotateCcw className="h-3.5 w-3.5" />
                                  </Button>
                                  {!m.error &&
                                    FOLLOW_UPS.map((f) => (
                                      <button key={f} onClick={() => send(f)} className="rounded-full border border-border px-2.5 py-1 text-xs text-muted transition hover:border-primary/40 hover:text-primary">
                                        {f}
                                      </button>
                                    ))}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-border p-3 sm:p-4">
          {files.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {files.map((f, i) => (
                <span key={i} className="chip">
                  {f.kind === "image" ? <ImageIcon className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
                  <span className="max-w-[160px] truncate">{f.name}</span>
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Quitar ${f.name}`}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <form
            className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-border bg-surface-2/50 p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input ref={fileRef} type="file" accept={ACCEPTED} multiple hidden onChange={(e) => addFiles(e.target.files)} />
            <Button type="button" variant="ghost" size="icon" onClick={() => fileRef.current?.click()} aria-label="Adjuntar apuntes, PDF o imagen" title="Adjuntar PDF, imagen o texto">
              <Paperclip className="h-5 w-5" />
            </Button>
            <textarea
              ref={textRef}
              rows={1}
              value={input}
              maxLength={20000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              onPaste={(e) => {
                if (e.clipboardData.files.length) {
                  e.preventDefault();
                  addFiles(e.clipboardData.files);
                }
              }}
              placeholder="Escribe tu pregunta…"
              title="Enter para enviar · Shift+Enter para nueva línea"
              className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent px-1 py-2 text-[15px] outline-none placeholder:text-muted/70"
              aria-label="Mensaje para el profesor"
            />
            {busy ? (
              <Button type="button" size="icon" variant="secondary" onClick={() => abortRef.current?.abort()} aria-label="Detener respuesta">
                <Square className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" size="icon" disabled={!input.trim() && !files.length} aria-label="Enviar">
                <Send className="h-4 w-4" />
              </Button>
            )}
          </form>
          <p className="mt-1.5 text-center text-[11px] text-muted">
            {status.ai ? "La IA puede equivocarse: contrasta la información importante." : <Badge tone="warning">Modo demostración</Badge>}
          </p>
        </div>
      </section>
    </div>
  );
}

export default function TutorPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <TutorInner />
    </Suspense>
  );
}
