"use client";

import { motion } from "framer-motion";
import { BookMarked, Bot, CalendarClock, ClipboardList, Copy, Download, Eye, EyeOff, FileText, FunctionSquare, GitBranch, HelpCircle, ImageIcon, Layers, ListTree, Sparkles, Trash2, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { aiGenerate, MAX_FILE_MB, useStatus } from "@/lib/ai/client";
import { summarizeLocally } from "@/lib/local/summarize";
import { ACCEPTED, extractPdfText, fileForAI, fileKind } from "@/lib/files";
import type { Attachment, SummaryDoc, SummaryResult } from "@/lib/types";
import { SUMMARY_XP } from "@/lib/gamification";
import { newCardFields } from "@/lib/srs";
import { cn, dateKey, relativeDay, todayKey, uid } from "@/lib/utils";
import { SUBJECTS } from "@/lib/constants";
import { Badge, Button, Card, CardTitle, DemoBadge, EmptyState, ErrorBox, Field, LoadingBlock, PageHeader, Segmented } from "@/components/ui";
import { toast } from "@/components/toast";

type Tab = "resumen" | "conceptos" | "fechas" | "formulas" | "esquema" | "preguntas";

function toMarkdown(r: SummaryResult): string {
  const lines = [`# ${r.title}`, "", r.overview, ""];
  for (const s of r.sections) lines.push(`## ${s.heading}`, ...s.points.map((p) => `- ${p}`), "");
  if (r.keyConcepts.length) lines.push("## Conceptos clave", ...r.keyConcepts.map((k) => `- **${k.term}**: ${k.definition}`), "");
  if (r.dates.length) lines.push("## Fechas", ...r.dates.map((d) => `- **${d.date}**: ${d.event}`), "");
  if (r.formulas.length) lines.push("## Fórmulas", ...r.formulas.map((f) => `- \`${f.formula}\` — ${f.meaning}`), "");
  if (r.outline.length) lines.push("## Esquema", ...r.outline.map((o) => `${o.match(/^\s*/)?.[0] ?? ""}- ${o.trim()}`), "");
  if (r.questions.length) lines.push("## Preguntas de repaso", ...r.questions.map((q, i) => `${i + 1}. ${q.question}\n   - _${q.answer}_`));
  return lines.join("\n");
}

export default function SummarizerPage() {
  const router = useRouter();
  const status = useStatus();
  const { profile, summaries, addSummary, deleteSummary, addActivity, addDeck, addCards, activities } = useStore();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState<SummaryDoc | null>(summaries[0] ?? null);
  const [tab, setTab] = useState<Tab>("resumen");
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[] | null) => {
    if (!list) return;
    const arr = Array.from(list);
    for (const f of arr) {
      if (!fileKind(f)) {
        toast.error("Formato no admitido", `${f.name}: usa PDF, imagen (JPG, PNG, WEBP) o texto.`);
        continue;
      }
      if (f.size > MAX_FILE_MB * 1024 * 1024) {
        toast.error("Archivo demasiado grande", `${f.name} supera ${MAX_FILE_MB} MB.`);
        continue;
      }
      setFiles((p) => (p.length >= 3 ? p : [...p, f]));
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const run = async () => {
    setError("");
    if (!text.trim() && !files.length) return setError("Pega tus apuntes o sube un archivo para empezar.");
    setLoading(true);
    try {
      let result: SummaryResult;
      let source: SummaryDoc["source"];
      if (status.ai) {
        const attachments: Attachment[] = await Promise.all(files.map((f) => fileForAI(f, status.pdfInput, MAX_FILE_MB)));
        result = await aiGenerate<SummaryResult>({ task: "summarize", text: text.trim() || undefined, attachments: attachments.length ? attachments : undefined, course: profile?.course });
        source = "ai";
      } else {
        const parts = [text];
        for (const f of files) {
          const k = fileKind(f);
          if (k === "pdf") parts.push(await extractPdfText(f));
          else if (k === "text") parts.push(await f.text());
          else throw new Error(`«${f.name}» es una imagen: para leer fotos de apuntes hace falta la IA. Puedes pegar el texto o subir un PDF.`);
        }
        result = summarizeLocally(parts.join("\n\n"), files[0]?.name.replace(/\.[^.]+$/, ""));
        source = "local";
      }
      const doc: SummaryDoc = { id: uid("sum"), createdAt: new Date().toISOString(), source, fileName: files.map((f) => f.name).join(", ") || undefined, subject: subject || undefined, result };
      addSummary(doc);
      // XP solo para los 3 primeros resúmenes del día (evita acumular XP sin aprender)
      const todayCount = activities.filter((a) => a.type === "summary" && a.day === todayKey()).length;
      addActivity({ type: "summary", subject: subject || undefined, minutes: 0, xp: todayCount < 3 ? SUMMARY_XP : 0, label: `Resumen: ${result.title}` });
      setCurrent(doc);
      setTab("resumen");
      setRevealed({});
      setText("");
      setFiles([]);
      toast.success("Resumen listo", source === "ai" ? "Analizado con IA." : "Generado en tu navegador (sin IA).");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const toCards = (doc: SummaryDoc) => {
    const r = doc.result;
    const list = [
      ...r.keyConcepts.map((k) => ({ front: `¿Qué es ${k.term}?`, back: k.definition })),
      ...r.dates.map((d) => ({ front: `¿Qué ocurrió en ${d.date}?`, back: d.event })),
      ...r.formulas.map((f) => ({ front: `Fórmula: ${f.meaning}`, back: f.formula })),
      ...r.questions.map((q) => ({ front: q.question, back: q.answer })),
    ].filter((c) => c.front && c.back);
    if (!list.length) return toast.info("No hay contenido para convertir en tarjetas");
    const deckId = addDeck(r.title.slice(0, 60), doc.subject);
    addCards(list.map((c) => ({ id: uid("card"), deckId, ...c, createdAt: new Date().toISOString(), ...newCardFields() })));
    toast.success(`${list.length} flashcards creadas`, `Mazo «${r.title.slice(0, 40)}»`);
  };

  const copy = async (doc: SummaryDoc) => {
    try {
      await navigator.clipboard.writeText(toMarkdown(doc.result));
      toast.success("Resumen copiado");
    } catch {
      toast.error("No se pudo copiar");
    }
  };

  const download = (doc: SummaryDoc) => {
    const blob = new Blob([toMarkdown(doc.result)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.result.title.replace(/[^\wáéíóúñ -]/gi, "").slice(0, 50) || "resumen"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const r = current?.result;
  const tabs: { value: Tab; label: React.ReactNode; count?: number }[] = r
    ? [
        { value: "resumen", label: <><BookMarked className="h-4 w-4" /> Resumen</> },
        { value: "conceptos", label: <><Sparkles className="h-4 w-4" /> Conceptos</>, count: r.keyConcepts.length },
        { value: "fechas", label: <><CalendarClock className="h-4 w-4" /> Fechas</>, count: r.dates.length },
        { value: "formulas", label: <><FunctionSquare className="h-4 w-4" /> Fórmulas</>, count: r.formulas.length },
        { value: "esquema", label: <><ListTree className="h-4 w-4" /> Esquema</> },
        { value: "preguntas", label: <><HelpCircle className="h-4 w-4" /> Preguntas</>, count: r.questions.length },
      ]
    : [];

  return (
    <div>
      <PageHeader title="Resumidor inteligente" subtitle="Sube PDFs, fotos de tus apuntes o pega texto: obtén resumen, conceptos, fechas, fórmulas, esquema y preguntas." icon={<FileText className="h-5 w-5" />} />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Entrada */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <Card>
            <CardTitle icon={<Upload className="h-5 w-5" />}>Tu material</CardTitle>
            {loading ? (
              <LoadingBlock label={status.ai ? "Analizando el contenido con IA…" : "Analizando el texto en tu navegador…"} />
            ) : (
              <div className="flex flex-col gap-4">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    addFiles(e.dataTransfer.files);
                  }}
                  onClick={() => fileRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
                  className={cn("flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition", dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-surface-2/50")}
                >
                  <Upload className="h-7 w-7 text-primary" />
                  <p className="mt-2 text-sm font-medium">Arrastra aquí o haz clic para subir</p>
                  <p className="text-xs text-muted">PDF, imágenes (JPG, PNG, WEBP) o .txt · máx. {MAX_FILE_MB} MB · hasta 3</p>
                  <input ref={fileRef} type="file" hidden multiple accept={ACCEPTED} onChange={(e) => addFiles(e.target.files)} />
                </div>
                {files.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {files.map((f, i) => (
                      <span key={i} className="chip">
                        {fileKind(f) === "image" ? <ImageIcon className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
                        <span className="max-w-[170px] truncate">{f.name}</span>
                        <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Quitar ${f.name}`}>
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <Field label="…o pega tus apuntes" htmlFor="notes">
                  <textarea id="notes" className="input min-h-[160px]" maxLength={150000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Pega aquí el texto de tus apuntes, un tema del libro…" />
                </Field>
                <Field label="Asignatura (opcional)" htmlFor="subj">
                  <select id="subj" className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
                    <option value="">Sin asignatura</option>
                    {[...new Set([...(profile?.subjects ?? []), ...SUBJECTS])].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                {!status.ai && status.loaded && <p className="rounded-xl bg-warning/10 p-3 text-xs"><strong>Sin IA</strong> el resumen se hace en tu navegador con técnicas de extracción (funciona con texto y PDFs con texto). Para fotos de apuntes y resúmenes que entienden el contenido, conecta la IA.</p>}
                {error && <ErrorBox message={error} />}
                <Button size="lg" onClick={run}>
                  <Sparkles className="h-5 w-5" /> Analizar y resumir
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <CardTitle icon={<FileText className="h-5 w-5" />}>Mis resúmenes</CardTitle>
            {summaries.length === 0 ? (
              <p className="text-sm text-muted">Aquí se guardarán tus resúmenes.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {summaries.map((d) => (
                  <li key={d.id} className={cn("group flex items-center gap-2 rounded-xl pr-1", current?.id === d.id ? "bg-primary/10" : "hover:bg-surface-2")}>
                    <button className="min-w-0 flex-1 px-3 py-2 text-left" onClick={() => { setCurrent(d); setTab("resumen"); setRevealed({}); }}>
                      <p className="flex items-center gap-1.5 truncate text-sm font-medium">{d.result.title} <DemoBadge show={!!d.demo} /></p>
                      <p className="text-[11px] text-muted">{relativeDay(dateKey(d.createdAt))} · {d.source === "ai" ? "IA" : "Local"}{d.subject ? ` · ${d.subject}` : ""}</p>
                    </button>
                    <button onClick={() => { if (confirm("¿Eliminar este resumen?")) { deleteSummary(d.id); if (current?.id === d.id) setCurrent(null); } }} className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Eliminar resumen">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Resultado */}
        <div className="min-w-0 lg:col-span-3">
          {!current || !r ? (
            <EmptyState icon={<Sparkles className="h-6 w-6" />} title="Tu resumen aparecerá aquí" description="Separado por apartados, con conceptos clave, fechas, fórmulas, un esquema y preguntas para comprobar si lo has entendido." />
          ) : (
            <motion.div key={current.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-0">
                <div className="border-b border-border p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={current.source === "ai" ? "primary" : "default"}>{current.source === "ai" ? "Generado con IA" : "Generado sin IA"}</Badge>
                    {current.subject && <Badge tone="accent">{current.subject}</Badge>}
                    <DemoBadge show={!!current.demo} />
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold">{r.title}</h2>
                  {current.fileName && <p className="text-xs text-muted">Fuente: {current.fileName}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => toCards(current)}><Layers className="h-3.5 w-3.5" /> Crear flashcards</Button>
                    <Button size="sm" variant="outline" onClick={() => router.push(`/exams?subject=${encodeURIComponent(current.subject ?? "")}&topic=${encodeURIComponent(r.title.slice(0, 140))}`)}><ClipboardList className="h-3.5 w-3.5" /> Examinarme</Button>
                    <Button size="sm" variant="outline" onClick={() => router.push(`/tutor?subject=${encodeURIComponent(current.subject ?? "")}&q=${encodeURIComponent(`Tengo un resumen sobre «${r.title}». ${r.overview}\n\n¿Me explicas las ideas más difíciles y me haces preguntas para comprobar que lo entiendo?`)}`)}><Bot className="h-3.5 w-3.5" /> Profesor</Button>
                    <Button size="sm" variant="ghost" onClick={() => copy(current)} aria-label="Copiar"><Copy className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => download(current)} aria-label="Descargar Markdown"><Download className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
                <div className="overflow-x-auto border-b border-border px-3 py-2">
                  <Segmented value={tab} onChange={setTab} options={tabs.map((t) => ({ value: t.value, label: <>{t.label}{t.count !== undefined && <span className="ml-0.5 text-[10px] text-muted">{t.count}</span>}</> }))} />
                </div>
                <div className="p-5">
                  {tab === "resumen" && (
                    <div className="flex flex-col gap-5">
                      <p className="rounded-xl bg-primary/5 p-4 text-[15px] leading-relaxed">{r.overview}</p>
                      {r.sections.map((s, i) => (
                        <div key={i}>
                          <h3 className="mb-2 flex items-center gap-2 font-display font-semibold"><span className="gradient-brand flex h-6 w-6 items-center justify-center rounded-md text-xs text-white">{i + 1}</span>{s.heading.replace(/^\d+\.\s*/, "")}</h3>
                          <ul className="flex flex-col gap-1.5 pl-8">
                            {s.points.map((p, j) => <li key={j} className="list-disc text-[15px] leading-relaxed marker:text-primary">{p}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                  {tab === "conceptos" && (r.keyConcepts.length ? (
                    <dl className="grid gap-3 sm:grid-cols-2">
                      {r.keyConcepts.map((k, i) => (
                        <div key={i} className="rounded-xl border border-border p-3">
                          <dt className="font-semibold text-primary">{k.term}</dt>
                          <dd className="mt-1 text-sm text-muted">{k.definition}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : <p className="text-sm text-muted">No se han detectado definiciones.</p>)}
                  {tab === "fechas" && (r.dates.length ? (
                    <ol className="relative ml-3 border-l-2 border-primary/30">
                      {r.dates.map((d, i) => (
                        <li key={i} className="mb-4 ml-5">
                          <span className="gradient-brand absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full" />
                          <p className="font-semibold">{d.date}</p>
                          <p className="text-sm text-muted">{d.event}</p>
                        </li>
                      ))}
                    </ol>
                  ) : <p className="text-sm text-muted">No hay fechas relevantes en este material.</p>)}
                  {tab === "formulas" && (r.formulas.length ? (
                    <div className="flex flex-col gap-3">
                      {r.formulas.map((f, i) => (
                        <div key={i} className="rounded-xl border border-border p-3">
                          <code className="block overflow-x-auto rounded-lg bg-surface-2 px-3 py-2 font-mono text-base">{f.formula}</code>
                          <p className="mt-2 text-sm text-muted">{f.meaning}</p>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-sm text-muted">No hay fórmulas en este material.</p>)}
                  {tab === "esquema" && (
                    <div className="flex flex-col gap-1 font-medium">
                      {r.outline.map((line, i) => {
                        const depth = Math.floor((line.match(/^\s*/)?.[0].length ?? 0) / 2);
                        return (
                          <div key={i} className="flex items-center gap-2" style={{ paddingLeft: depth * 22 }}>
                            {depth === 0 ? <GitBranch className="h-4 w-4 text-accent" /> : <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", depth === 1 ? "bg-primary" : "bg-muted")} />}
                            <span className={cn(depth === 0 ? "font-display text-lg font-bold" : depth === 1 ? "font-semibold" : "text-sm font-normal text-muted")}>{line.trim()}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {tab === "preguntas" && (
                    <div className="flex flex-col gap-3">
                      <p className="text-sm text-muted">Intenta responder mentalmente antes de ver la respuesta: recordar activamente es lo que fija el aprendizaje.</p>
                      {r.questions.map((q, i) => (
                        <div key={i} className="rounded-xl border border-border p-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium">{i + 1}. {q.question}</p>
                            <Button size="sm" variant="ghost" onClick={() => setRevealed({ ...revealed, [i]: !revealed[i] })}>
                              {revealed[i] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {revealed[i] ? "Ocultar" : "Ver"}
                            </Button>
                          </div>
                          {revealed[i] && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 rounded-lg bg-success/10 p-2.5 text-sm">{q.answer}</motion.p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
