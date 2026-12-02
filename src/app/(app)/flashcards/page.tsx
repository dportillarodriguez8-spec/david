"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Edit3, Flag, FolderPlus, Layers, Pencil, Play, Plus, RotateCw, Sparkles, Trash2, Upload, Wand2, PartyPopper } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { aiGenerate, useStatus } from "@/lib/ai/client";
import { isDue, newCardFields, previewInterval, xpForRating } from "@/lib/srs";
import { flashcardsLocally } from "@/lib/local/summarize";
import { ACCEPTED, extractPdfText, fileForAI, fileKind } from "@/lib/files";
import type { Attachment, Rating } from "@/lib/types";
import { cn, formatDateShort, relativeDay, todayKey, uid } from "@/lib/utils";
import { SUBJECTS } from "@/lib/constants";
import { Badge, Button, Card, DemoBadge, EmptyState, ErrorBox, Field, LoadingBlock, Modal, PageHeader, ProgressBar, Segmented } from "@/components/ui";
import { toast } from "@/components/toast";

type View = { kind: "decks" } | { kind: "deck"; deckId: string } | { kind: "review"; deckId?: string; mode: "due" | "difficult" | "all" };

const RATINGS: { r: Rating; label: string; cls: string }[] = [
  { r: 0, label: "Otra vez", cls: "bg-danger/10 text-danger hover:bg-danger/20" },
  { r: 1, label: "Difícil", cls: "bg-warning/10 text-warning hover:bg-warning/20" },
  { r: 2, label: "Bien", cls: "bg-primary/10 text-primary hover:bg-primary/20" },
  { r: 3, label: "Fácil", cls: "bg-success/10 text-success hover:bg-success/20" },
];

function FlashcardsInner() {
  const params = useSearchParams();
  const { decks, cards, profile, addDeck, updateDeck, deleteDeck, addCards, updateCard, deleteCard } = useStore();
  const [view, setView] = useState<View>(params.get("review") ? { kind: "review", mode: "due" } : { kind: "decks" });
  const [deckModal, setDeckModal] = useState<{ id?: string; name: string; subject: string } | null>(null);
  const [cardModal, setCardModal] = useState<{ id?: string; deckId: string; front: string; back: string } | null>(null);
  const [genOpen, setGenOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const today = todayKey();
  const dueAll = cards.filter((c) => isDue(c, today)).length;
  const difficultAll = cards.filter((c) => c.difficult).length;

  const saveDeck = () => {
    if (!deckModal) return;
    const name = deckModal.name.trim();
    if (name.length < 2) return setErrors({ deck: "El nombre debe tener al menos 2 caracteres." });
    if (deckModal.id) updateDeck(deckModal.id, { name, subject: deckModal.subject || undefined });
    else addDeck(name, deckModal.subject || undefined);
    toast.success(deckModal.id ? "Mazo actualizado" : "Mazo creado");
    setDeckModal(null);
    setErrors({});
  };

  const saveCard = () => {
    if (!cardModal) return;
    const e: Record<string, string> = {};
    if (!cardModal.deckId) e.deck = "Elige un mazo.";
    if (cardModal.front.trim().length < 2) e.front = "Escribe la pregunta.";
    if (cardModal.back.trim().length < 1) e.back = "Escribe la respuesta.";
    setErrors(e);
    if (Object.keys(e).length) return;
    if (cardModal.id) updateCard(cardModal.id, { front: cardModal.front.trim(), back: cardModal.back.trim(), deckId: cardModal.deckId });
    else addCards([{ id: uid("card"), deckId: cardModal.deckId, front: cardModal.front.trim(), back: cardModal.back.trim(), createdAt: new Date().toISOString(), ...newCardFields() }]);
    toast.success(cardModal.id ? "Tarjeta actualizada" : "Tarjeta añadida");
    // Mantiene el modal abierto para añadir varias seguidas
    if (cardModal.id) setCardModal(null);
    else setCardModal({ deckId: cardModal.deckId, front: "", back: "" });
  };

  if (view.kind === "review") return <Review deckId={view.deckId} mode={view.mode} onExit={() => setView(view.deckId ? { kind: "deck", deckId: view.deckId } : { kind: "decks" })} />;

  const modals = (
    <>
      <Modal open={!!deckModal} onClose={() => setDeckModal(null)} title={deckModal?.id ? "Editar mazo" : "Nuevo mazo"} footer={<><Button variant="ghost" onClick={() => setDeckModal(null)}>Cancelar</Button><Button onClick={saveDeck}>Guardar</Button></>}>
        {deckModal && (
          <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); saveDeck(); }}>
            <Field label="Nombre del mazo" error={errors.deck} htmlFor="deckname">
              <input id="deckname" className="input" autoFocus maxLength={60} value={deckModal.name} onChange={(e) => setDeckModal({ ...deckModal, name: e.target.value })} placeholder="Ej.: Biología · Tema 3" />
            </Field>
            <Field label="Asignatura (opcional)" htmlFor="decksubj">
              <select id="decksubj" className="input" value={deckModal.subject} onChange={(e) => setDeckModal({ ...deckModal, subject: e.target.value })}>
                <option value="">Sin asignatura</option>
                {[...new Set([...(profile?.subjects ?? []), ...SUBJECTS])].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </form>
        )}
      </Modal>
      <Modal open={!!cardModal} onClose={() => setCardModal(null)} title={cardModal?.id ? "Editar tarjeta" : "Nueva tarjeta"} footer={<><Button variant="ghost" onClick={() => setCardModal(null)}>Cerrar</Button><Button onClick={saveCard}>{cardModal?.id ? "Guardar" : "Añadir tarjeta"}</Button></>}>
        {cardModal && (
          <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); saveCard(); }}>
            <Field label="Mazo" error={errors.deck} htmlFor="carddeck">
              <select id="carddeck" className="input" value={cardModal.deckId} onChange={(e) => setCardModal({ ...cardModal, deckId: e.target.value })}>
                <option value="">Elige…</option>
                {decks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Anverso (pregunta)" error={errors.front} htmlFor="front">
              <textarea id="front" className="input min-h-[80px]" maxLength={1000} autoFocus value={cardModal.front} onChange={(e) => setCardModal({ ...cardModal, front: e.target.value })} />
            </Field>
            <Field label="Reverso (respuesta)" error={errors.back} htmlFor="back">
              <textarea id="back" className="input min-h-[80px]" maxLength={2000} value={cardModal.back} onChange={(e) => setCardModal({ ...cardModal, back: e.target.value })} />
            </Field>
          </form>
        )}
      </Modal>
      <GenerateModal open={genOpen} onClose={() => setGenOpen(false)} defaultDeckId={view.kind === "deck" ? view.deckId : undefined} />
    </>
  );

  if (view.kind === "deck") {
    const deck = decks.find((d) => d.id === view.deckId);
    if (!deck) return <EmptyState icon={<Layers className="h-6 w-6" />} title="Este mazo ya no existe" action={<Button onClick={() => setView({ kind: "decks" })}>Ver mazos</Button>} />;
    const list = cards.filter((c) => c.deckId === deck.id);
    const due = list.filter((c) => isDue(c, today)).length;
    return (
      <div>
        {modals}
        <button onClick={() => setView({ kind: "decks" })} className="mb-4 flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> Todos los mazos</button>
        <PageHeader
          title={deck.name}
          subtitle={`${list.length} tarjetas · ${due} para hoy${deck.subject ? ` · ${deck.subject}` : ""}`}
          icon={<Layers className="h-5 w-5" />}
          actions={
            <>
              <Button onClick={() => setView({ kind: "review", deckId: deck.id, mode: due ? "due" : "all" })} disabled={!list.length}><Play className="h-4 w-4" /> {due ? `Repasar (${due})` : "Repasar todo"}</Button>
              <Button variant="outline" onClick={() => setCardModal({ deckId: deck.id, front: "", back: "" })}><Plus className="h-4 w-4" /> Tarjeta</Button>
              <Button variant="outline" onClick={() => setGenOpen(true)}><Wand2 className="h-4 w-4" /> Desde apuntes</Button>
              <Button variant="ghost" size="icon" aria-label="Editar mazo" onClick={() => setDeckModal({ id: deck.id, name: deck.name, subject: deck.subject ?? "" })}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" aria-label="Eliminar mazo" onClick={() => { if (confirm(`¿Eliminar «${deck.name}» y sus ${list.length} tarjetas?`)) { deleteDeck(deck.id); setView({ kind: "decks" }); toast.success("Mazo eliminado"); } }}><Trash2 className="h-4 w-4" /></Button>
            </>
          }
        />
        {list.length === 0 ? (
          <EmptyState icon={<Layers className="h-6 w-6" />} title="Este mazo está vacío" description="Añade tarjetas a mano o genéralas automáticamente a partir de tus apuntes." action={<div className="flex gap-2"><Button onClick={() => setCardModal({ deckId: deck.id, front: "", back: "" })}>Añadir tarjeta</Button><Button variant="outline" onClick={() => setGenOpen(true)}>Generar desde apuntes</Button></div>} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {list.map((c) => (
              <Card key={c.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{c.front}</p>
                  <div className="flex shrink-0 gap-0.5">
                    <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={c.difficult ? "Quitar de difíciles" : "Marcar como difícil"} onClick={() => updateCard(c.id, { difficult: !c.difficult })}><Flag className={cn("h-4 w-4", c.difficult && "fill-warning text-warning")} /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Editar tarjeta" onClick={() => setCardModal({ id: c.id, deckId: c.deckId, front: c.front, back: c.back })}><Edit3 className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Eliminar tarjeta" onClick={() => confirm("¿Eliminar esta tarjeta?") && deleteCard(c.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm text-muted">{c.back}</p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                  <Badge tone={isDue(c, today) ? "primary" : "default"}>{isDue(c, today) ? "Para hoy" : `Próximo: ${relativeDay(c.due)}`}</Badge>
                  {c.reviews > 0 && <Badge>{Math.round((c.correctReviews / c.reviews) * 100)}% aciertos</Badge>}
                  {c.difficult && <Badge tone="warning">Difícil</Badge>}
                  <DemoBadge show={!!c.demo} />
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Lista de mazos
  return (
    <div>
      {modals}
      <PageHeader
        title="Flashcards"
        subtitle="Repetición espaciada: repasa cada tarjeta justo antes de olvidarla."
        icon={<Layers className="h-5 w-5" />}
        actions={
          <>
            <Button variant="outline" onClick={() => setDeckModal({ name: "", subject: "" })}><FolderPlus className="h-4 w-4" /> Mazo</Button>
            <Button variant="outline" onClick={() => (decks.length ? setCardModal({ deckId: decks[0].id, front: "", back: "" }) : toast.info("Primero crea un mazo"))}><Plus className="h-4 w-4" /> Tarjeta</Button>
            <Button onClick={() => setGenOpen(true)}><Wand2 className="h-4 w-4" /> Generar desde apuntes</Button>
          </>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center justify-between gap-3 p-4">
          <div><p className="text-xs text-muted">Para repasar hoy</p><p className="font-display text-2xl font-bold">{dueAll}</p></div>
          <Button disabled={!dueAll} onClick={() => setView({ kind: "review", mode: "due" })}><Play className="h-4 w-4" /> Repasar</Button>
        </Card>
        <Card className="flex items-center justify-between gap-3 p-4">
          <div><p className="text-xs text-muted">Tarjetas difíciles</p><p className="font-display text-2xl font-bold">{difficultAll}</p></div>
          <Button variant="outline" disabled={!difficultAll} onClick={() => setView({ kind: "review", mode: "difficult" })}><Flag className="h-4 w-4" /> Practicar</Button>
        </Card>
        <Card className="flex items-center justify-between gap-3 p-4">
          <div><p className="text-xs text-muted">Total de tarjetas</p><p className="font-display text-2xl font-bold">{cards.length}</p></div>
          <p className="text-right text-xs text-muted">{cards.filter((c) => c.interval >= 21).length} dominadas<br />(intervalo ≥ 3 sem.)</p>
        </Card>
      </div>

      {decks.length === 0 ? (
        <EmptyState icon={<Layers className="h-6 w-6" />} title="Crea tu primer mazo" description="Organiza tus tarjetas por asignatura o tema. También puedes generarlas automáticamente desde tus apuntes." action={<div className="flex flex-wrap justify-center gap-2"><Button onClick={() => setDeckModal({ name: "", subject: "" })}>Crear mazo</Button><Button variant="outline" onClick={() => setGenOpen(true)}>Generar desde apuntes</Button></div>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((d, i) => {
            const list = cards.filter((c) => c.deckId === d.id);
            const due = list.filter((c) => isDue(c, today)).length;
            const mastered = list.filter((c) => c.interval >= 21).length;
            return (
              <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Card className="group flex h-full cursor-pointer flex-col gap-3 transition hover:border-primary/40 hover:shadow-glow" onClick={() => setView({ kind: "deck", deckId: d.id })}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="gradient-brand flex h-10 w-10 items-center justify-center rounded-xl text-white"><Layers className="h-5 w-5" /></div>
                    <DemoBadge show={!!d.demo} />
                  </div>
                  <div>
                    <p className="font-display font-semibold">{d.name}</p>
                    <p className="text-xs text-muted">{d.subject ?? "Sin asignatura"} · {list.length} tarjetas</p>
                  </div>
                  <ProgressBar value={list.length ? mastered / list.length : 0} className="h-1.5" />
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-xs text-muted">{mastered}/{list.length} dominadas</span>
                    {due > 0 ? (
                      <Button size="sm" onClick={(e) => { e.stopPropagation(); setView({ kind: "review", deckId: d.id, mode: "due" }); }}><Play className="h-3.5 w-3.5" /> {due}</Button>
                    ) : (
                      <Badge tone="success"><Check className="h-3 w-3" /> Al día</Badge>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ───────────── Sesión de repaso ───────────── */
function Review({ deckId, mode, onExit }: { deckId?: string; mode: "due" | "difficult" | "all"; onExit: () => void }) {
  const { cards, reviewCard, addActivity, decks } = useStore();
  const today = todayKey();
  const initial = useMemo(() => {
    const pool = cards.filter((c) => !deckId || c.deckId === deckId);
    const list = mode === "due" ? pool.filter((c) => isDue(c, today)) : mode === "difficult" ? pool.filter((c) => c.difficult) : pool;
    return list.map((c) => c.id).sort(() => Math.random() - 0.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [queue, setQueue] = useState<string[]>(initial);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ total: 0, correct: 0, xp: 0 });
  const startRef = useRef(Date.now());
  const savedRef = useRef(false);

  const current = cards.find((c) => c.id === queue[0]);
  const done = queue.length === 0;

  const saveSession = useCallback(() => {
    if (savedRef.current || stats.total === 0) return;
    savedRef.current = true;
    const minutes = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
    const deck = decks.find((d) => d.id === deckId);
    addActivity({ type: "flashcards", subject: deck?.subject, minutes, correct: stats.correct, total: stats.total, xp: stats.xp, label: `Repaso de ${stats.total} flashcards` });
  }, [stats, addActivity, decks, deckId]);

  useEffect(() => {
    if (done) saveSession();
  }, [done, saveSession]);

  const rate = useCallback(
    (r: Rating) => {
      if (!current || !flipped) return;
      reviewCard(current.id, r);
      setStats((s) => ({ total: s.total + 1, correct: s.correct + (r >= 2 ? 1 : 0), xp: s.xp + xpForRating(r) }));
      setFlipped(false);
      // "Otra vez" vuelve a aparecer al final de la sesión
      setQueue((q) => (r === 0 ? [...q.slice(1), q[0]] : q.slice(1)));
    },
    [current, flipped, reviewCard],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA" || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
      if (["1", "2", "3", "4"].includes(e.key)) rate((Number(e.key) - 1) as Rating);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rate]);

  const exit = () => {
    saveSession();
    onExit();
  };

  if (initial.length === 0)
    return (
      <div className="mx-auto max-w-xl">
        <EmptyState icon={<Check className="h-6 w-6" />} title="¡No hay tarjetas pendientes!" description="Vuelve mañana o repasa un mazo completo." action={<Button onClick={onExit}>Volver</Button>} />
      </div>
    );

  if (done)
    return (
      <Card className="mx-auto max-w-lg text-center">
        <div className="flex flex-col items-center gap-3 py-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="gradient-brand flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-glow"><PartyPopper className="h-8 w-8" /></motion.div>
          <h2 className="font-display text-2xl font-bold">¡Sesión completada!</h2>
          <p className="text-muted">Has repasado {stats.total} tarjetas y recordado bien {stats.correct}.</p>
          <Badge tone="accent">+{stats.xp} XP</Badge>
          <Button className="mt-2" onClick={onExit}>Terminar</Button>
        </div>
      </Card>
    );

  const progress = stats.total / (stats.total + queue.length);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={exit}><ArrowLeft className="h-4 w-4" /> Salir</Button>
        <span className="text-sm text-muted">{queue.length} restantes</span>
        <Badge tone="accent">+{stats.xp} XP</Badge>
      </div>
      <ProgressBar value={progress} className="mb-6" />

      {current && (
        <div className="flip-scene">
          <div className={cn("flip-card relative h-[320px] cursor-pointer sm:h-[360px]", flipped && "flipped")} onClick={() => setFlipped((f) => !f)} onKeyDown={(e) => e.key === "Enter" && setFlipped((f) => !f)} role="button" aria-label={flipped ? "Tarjeta (cara de respuesta): toca para girar" : "Tarjeta (cara de pregunta): toca para girar"} tabIndex={0}>
            <div className="flip-face card absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
              <Badge>Pregunta</Badge>
              <p className="mt-4 font-display text-xl font-semibold leading-snug sm:text-2xl">{current.front}</p>
              <p className="absolute bottom-5 flex items-center gap-1 text-xs text-muted"><RotateCw className="h-3.5 w-3.5" /> Toca o pulsa espacio para ver la respuesta</p>
            </div>
            <div className="flip-face flip-back card absolute inset-0 flex flex-col items-center justify-center overflow-y-auto border-primary/40 p-8 text-center">
              <Badge tone="primary">Respuesta</Badge>
              <p className="mt-4 whitespace-pre-wrap text-lg leading-relaxed">{current.back}</p>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {flipped ? (
          <motion.div key="rate" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6">
            <p className="mb-2 text-center text-sm text-muted">¿Qué tal la recordabas?</p>
            <div className="grid grid-cols-4 gap-2">
              {RATINGS.map(({ r, label, cls }) => (
                <button key={r} onClick={() => rate(r)} className={cn("flex flex-col items-center rounded-xl px-2 py-3 text-sm font-semibold transition active:scale-95", cls)}>
                  {label}
                  <span className="text-[11px] font-normal opacity-80">{current ? previewInterval(current, r) : ""}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 hidden text-center text-[11px] text-muted sm:block">Atajos: 1 · 2 · 3 · 4</p>
          </motion.div>
        ) : (
          <motion.div key="show" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 flex justify-center">
            <Button size="lg" onClick={() => setFlipped(true)}>Mostrar respuesta</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────── Generar tarjetas desde apuntes ───────────── */
function GenerateModal({ open, onClose, defaultDeckId }: { open: boolean; onClose: () => void; defaultDeckId?: string }) {
  const status = useStatus();
  const { decks, addDeck, addCards } = useStore();
  const [deckId, setDeckId] = useState(defaultDeckId ?? "__new");
  const [newDeckName, setNewDeckName] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState("15");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ front: string; back: string; keep: boolean }[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDeckId(defaultDeckId ?? (decks[0]?.id || "__new"));
      setPreview(null);
      setError("");
    }
  }, [open, defaultDeckId, decks]);

  const generate = async () => {
    setError("");
    if (!text.trim() && !file) return setError("Pega tus apuntes o sube un archivo.");
    if (text.trim() && text.trim().length < 60 && !file) return setError("Los apuntes son demasiado cortos (mínimo unas 60 letras).");
    setLoading(true);
    try {
      let out: { front: string; back: string }[];
      if (status.ai) {
        const attachments: Attachment[] = file ? [await fileForAI(file, status.pdfInput)] : [];
        const res = await aiGenerate<{ cards: { front: string; back: string }[] }>({ task: "flashcards", text: text.trim() || undefined, attachments: attachments.length ? attachments : undefined, count: Number(count) });
        out = res.cards;
      } else {
        let source = text;
        if (file) {
          const kind = fileKind(file);
          if (kind === "pdf") source += "\n\n" + (await extractPdfText(file));
          else if (kind === "text") source += "\n\n" + (await file.text());
          else throw new Error("Leer imágenes requiere la IA. Sube un PDF con texto o pega tus apuntes.");
        }
        out = flashcardsLocally(source, Number(count));
        if (!out.length) throw new Error("No he encontrado definiciones, fechas ni fórmulas claras. Consejo: escribe tus apuntes como «Término: definición», una por línea, o activa la IA.");
      }
      setPreview(out.filter((c) => c.front && c.back).map((c) => ({ ...c, keep: true })));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const save = () => {
    if (!preview) return;
    const chosen = preview.filter((c) => c.keep);
    if (!chosen.length) return setError("Selecciona al menos una tarjeta.");
    let target = deckId;
    if (target === "__new") {
      const name = newDeckName.trim() || (file ? file.name.replace(/\.[^.]+$/, "") : "Apuntes " + formatDateShort(todayKey()));
      target = addDeck(name);
    }
    addCards(chosen.map((c) => ({ id: uid("card"), deckId: target, front: c.front, back: c.back, createdAt: new Date().toISOString(), ...newCardFields() })));
    toast.success(`${chosen.length} tarjetas creadas`);
    setText("");
    setFile(null);
    setPreview(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Generar flashcards desde apuntes" wide footer={preview ? <><Button variant="ghost" onClick={() => setPreview(null)}>Atrás</Button><Button onClick={save}><Check className="h-4 w-4" /> Guardar {preview.filter((c) => c.keep).length}</Button></> : <><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button onClick={generate} loading={loading}><Sparkles className="h-4 w-4" /> Generar</Button></>}>
      {loading ? (
        <LoadingBlock label={status.ai ? "La IA está leyendo tus apuntes…" : "Buscando definiciones, fechas y fórmulas…"} />
      ) : preview ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">Revisa las tarjetas. Desmarca las que no quieras o edítalas.</p>
          {preview.map((c, i) => (
            <div key={i} className={cn("flex gap-3 rounded-xl border p-3", c.keep ? "border-primary/30" : "border-border opacity-60")}>
              <input type="checkbox" className="mt-1 h-4 w-4" checked={c.keep} onChange={(e) => setPreview(preview.map((x, j) => (j === i ? { ...x, keep: e.target.checked } : x)))} aria-label="Incluir tarjeta" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <input className="input py-1.5 font-medium" value={c.front} onChange={(e) => setPreview(preview.map((x, j) => (j === i ? { ...x, front: e.target.value } : x)))} aria-label="Pregunta" />
                <textarea className="input min-h-[52px] py-1.5 text-muted" value={c.back} onChange={(e) => setPreview(preview.map((x, j) => (j === i ? { ...x, back: e.target.value } : x)))} aria-label="Respuesta" />
              </div>
            </div>
          ))}
          {error && <ErrorBox message={error} />}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {!status.ai && <div className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs"><strong>Sin IA:</strong> se extraen definiciones («Término: definición», «X es…»), fechas y fórmulas. Con IA se generan tarjetas de cualquier contenido, incluidas fotos de apuntes.</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Guardar en" htmlFor="gendeck">
              <select id="gendeck" className="input" value={deckId} onChange={(e) => setDeckId(e.target.value)}>
                <option value="__new">+ Mazo nuevo</option>
                {decks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {deckId === "__new" && <input className="input mt-2" placeholder="Nombre del mazo nuevo" maxLength={60} value={newDeckName} onChange={(e) => setNewDeckName(e.target.value)} />}
            </Field>
            <Field label="Número máximo" htmlFor="gencount">
              <Segmented className="w-full" value={count} onChange={setCount} options={["10", "15", "25"].map((n) => ({ value: n, label: n }))} />
            </Field>
          </div>
          <Field label="Apuntes" htmlFor="gentext">
            <textarea id="gentext" className="input min-h-[150px]" maxLength={80000} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Pega tus apuntes aquí…\n\nEj.:\nMitocondria: orgánulo que produce energía (ATP).\nEn 1789 comenzó la Revolución Francesa."} />
          </Field>
          <div>
            <input ref={fileRef} type="file" hidden accept={ACCEPTED} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> {file ? file.name : "O sube un PDF, imagen o .txt"}</Button>
            {file && <button className="ml-2 text-xs text-muted hover:text-danger" onClick={() => setFile(null)}>Quitar</button>}
          </div>
          {error && <ErrorBox message={error} />}
        </div>
      )}
    </Modal>
  );
}

export default function FlashcardsPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <FlashcardsInner />
    </Suspense>
  );
}

