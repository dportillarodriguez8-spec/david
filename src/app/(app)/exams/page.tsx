"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, ArrowRight, Bot, Check, CheckCircle2, ClipboardList, History, Layers, RotateCcw, Sparkles, Target, Trash2, Trophy, XCircle, CircleDashed } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { useSnapshot } from "@/lib/hooks";
import { aiGenerate, ClientAIError, useStatus } from "@/lib/ai/client";
import { bankSubjects, generateBankExam, gradeOpenLocally } from "@/lib/demo/questionBank";
import { examXp } from "@/lib/gamification";
import { frequentErrors } from "@/lib/analytics";
import { newCardFields } from "@/lib/srs";
import type { Difficulty, ExamAnswer, ExamQuestion, ExamResult, QuestionType, Verdict } from "@/lib/types";
import { DIFFICULTY_LABEL, SUBJECTS } from "@/lib/constants";
import { cn, dateKey, relativeDay, uid } from "@/lib/utils";
import { Badge, Button, Card, CardTitle, DemoBadge, EmptyState, ErrorBox, Field, LoadingBlock, PageHeader, ProgressBar, ProgressRing, Segmented } from "@/components/ui";
import { toast } from "@/components/toast";

type Phase = "setup" | "loading" | "taking" | "grading" | "results";

const TYPE_LABEL: Record<QuestionType, string> = { mcq: "Tipo test", tf: "Verdadero / Falso", open: "Abierta" };

interface AIExam {
  questions: { type: QuestionType; question: string; options: string[]; correctIndex: number; correctBool: boolean; modelAnswer: string; keywords: string[]; explanation: string; concept: string }[];
}

function scoreOf(answers: ExamAnswer[]) {
  if (!answers.length) return 0;
  const pts = answers.reduce((n, a) => n + (a.verdict === "correct" ? 1 : a.verdict === "partial" ? 0.5 : 0), 0);
  return Math.round((pts / answers.length) * 100) / 10;
}

function ExamsInner() {
  const params = useSearchParams();
  const router = useRouter();
  const status = useStatus();
  const snap = useSnapshot();
  const { profile, saveExam, deleteExam, addDeck, addCards, decks } = useStore();
  const exams = snap.exams;

  const bank = useMemo(() => bankSubjects(), []);
  const [phase, setPhase] = useState<Phase>("setup");
  const [tab, setTab] = useState<"new" | "history">("new");
  const [subject, setSubject] = useState(params.get("subject") || profile?.subjects[0] || "");
  const [customSubject, setCustomSubject] = useState("");
  const [topic, setTopic] = useState(params.get("topic") || "");
  const [difficulty, setDifficulty] = useState<Difficulty>((params.get("difficulty") as Difficulty) || "media");
  const [count, setCount] = useState(5);
  const [types, setTypes] = useState<QuestionType[]>(["mcq", "tf", "open"]);
  const [notes, setNotes] = useState("");
  const [reinforce, setReinforce] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | boolean | string | null)[]>([]);
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [xpGained, setXpGained] = useState(0);
  const [viewing, setViewing] = useState<ExamResult | null>(null);
  const startRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const demoMode = status.loaded && !status.ai;
  const finalSubject = subject === "__custom" ? customSubject.trim() : subject;

  // En modo demo solo existen las asignaturas/temas del banco
  useEffect(() => {
    if (!demoMode) return;
    if (!bank.some((b) => b.subject === subject)) setSubject(bank[0].subject);
  }, [demoMode, bank, subject]);
  useEffect(() => {
    if (!demoMode) return;
    const topics = bank.find((b) => b.subject === subject)?.topics ?? [];
    if (!topics.includes(topic)) setTopic(topics[0] ?? "");
  }, [demoMode, bank, subject, topic]);

  const weakConcepts = useMemo(() => frequentErrors(snap, 20).filter((e) => e.subject === finalSubject).map((e) => e.concept).slice(0, 6), [snap, finalSubject]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!finalSubject) e.subject = "Elige o escribe una asignatura.";
    if (topic.trim().length < 2) e.topic = "Indica el tema del examen.";
    if (!types.length) e.types = "Elige al menos un tipo de pregunta.";
    setFormErrors(e);
    return !Object.keys(e).length;
  };

  const start = async () => {
    if (!validate()) return;
    setError("");
    setPhase("loading");
    try {
      let qs: ExamQuestion[];
      if (status.ai) {
        const controller = new AbortController();
        abortRef.current = controller;
        const out = await aiGenerate<AIExam>(
          { task: "exam", subject: finalSubject, topic: topic.trim(), difficulty, count, types, course: profile?.course, notes: notes.trim() || undefined, weakConcepts: reinforce && weakConcepts.length ? weakConcepts : undefined },
          controller.signal,
        );
        qs = out.questions
          .filter((q) => types.includes(q.type))
          .map((q) => ({
            id: uid("q"),
            type: q.type,
            question: q.question,
            options: q.type === "mcq" ? q.options.slice(0, 6) : undefined,
            correctIndex: q.type === "mcq" ? Math.max(0, Math.min(q.correctIndex, q.options.length - 1)) : undefined,
            correctBool: q.type === "tf" ? q.correctBool : undefined,
            modelAnswer: q.type === "open" ? q.modelAnswer : undefined,
            keywords: q.keywords,
            explanation: q.explanation,
            concept: q.concept,
          }))
          .filter((q) => q.type !== "mcq" || (q.options && q.options.length >= 2));
        if (!qs.length) throw new ClientAIError("La IA no generó preguntas válidas. Inténtalo de nuevo.");
      } else {
        const gen = generateBankExam(finalSubject, topic, difficulty, count, types);
        if (!gen?.length) throw new Error("No hay preguntas de demostración para ese tema.");
        qs = gen;
      }
      setQuestions(qs);
      setAnswers(qs.map(() => null));
      setIdx(0);
      startRef.current = Date.now();
      setPhase("taking");
    } catch (e) {
      if ((e as Error).name === "AbortError") return setPhase("setup");
      setError((e as Error).message);
      setPhase("setup");
    } finally {
      abortRef.current = null;
    }
  };

  const finish = async () => {
    const unanswered = answers.filter((a) => a === null || a === "").length;
    if (unanswered && !confirm(`Tienes ${unanswered} pregunta(s) sin responder. ¿Entregar de todas formas?`)) return;
    setPhase("grading");
    const graded: ExamAnswer[] = questions.map((q, i) => {
      const v = answers[i];
      if (q.type === "mcq") return { value: v, verdict: v === q.correctIndex ? "correct" : "incorrect" };
      if (q.type === "tf") return { value: v, verdict: v === q.correctBool ? "correct" : "incorrect" };
      return { value: v, verdict: "incorrect" };
    });

    // Preguntas abiertas: corrección con IA (o local por palabras clave)
    const openIdx = questions.map((q, i) => (q.type === "open" ? i : -1)).filter((i) => i >= 0);
    if (openIdx.length) {
      const toGrade = openIdx.filter((i) => typeof answers[i] === "string" && (answers[i] as string).trim());
      for (const i of openIdx) if (!toGrade.includes(i)) graded[i] = { value: answers[i], verdict: "incorrect", feedback: `No respondiste. Respuesta modelo: ${questions[i].modelAnswer}` };
      if (toGrade.length) {
        let done = false;
        if (status.ai) {
          try {
            const out = await aiGenerate<{ results: { index: number; verdict: Verdict; feedback: string }[] }>({
              task: "grade",
              subject: finalSubject,
              items: toGrade.map((i) => ({ index: i, question: questions[i].question, modelAnswer: questions[i].modelAnswer ?? "", answer: String(answers[i]) })),
            });
            for (const r of out.results) if (toGrade.includes(r.index)) graded[r.index] = { value: answers[r.index], verdict: r.verdict, feedback: r.feedback };
            done = true;
          } catch (e) {
            toast.error("No se pudo corregir con IA", `${(e as Error).message} Se usa la corrección automática por palabras clave.`);
          }
        }
        if (!done) {
          for (const i of toGrade) {
            const g = gradeOpenLocally(String(answers[i]), questions[i].keywords, questions[i].modelAnswer);
            graded[i] = { value: answers[i], verdict: g.verdict, feedback: `${g.feedback} (corrección aproximada por palabras clave)` };
          }
        }
      }
    }

    const score = scoreOf(graded);
    const durationMin = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
    const res: ExamResult = { id: uid("exam"), subject: finalSubject, topic: topic.trim(), difficulty, date: new Date().toISOString(), durationMin, questions, answers: graded, score, source: status.ai ? "ai" : "demo-bank" };
    const xp = examXp(graded, score);
    saveExam(res, xp);
    setResult(res);
    setXpGained(xp);
    setPhase("results");
  };

  const reset = () => {
    setPhase("setup");
    setResult(null);
    setQuestions([]);
    setAnswers([]);
  };

  const failedToCards = (r: ExamResult) => {
    const failed = r.questions.filter((_, i) => r.answers[i].verdict !== "correct");
    if (!failed.length) return toast.info("No hay fallos que convertir. ¡Perfecto!");
    const name = `Errores · ${r.subject}`;
    const deckId = decks.find((d) => d.name === name && !d.demo)?.id ?? addDeck(name, r.subject);
    addCards(
      failed.map((q) => ({
        id: uid("card"),
        deckId,
        front: q.question + (q.type === "tf" ? " (¿verdadero o falso?)" : ""),
        back: (q.type === "mcq" ? q.options![q.correctIndex!] : q.type === "tf" ? (q.correctBool ? "Verdadero" : "Falso") : q.modelAnswer ?? "") + `\n\n${q.explanation}`,
        createdAt: new Date().toISOString(),
        ...newCardFields(),
      })),
    );
    toast.success(`${failed.length} tarjeta(s) creadas`, `En el mazo «${name}».`);
  };

  // ── Vistas ──
  if (phase === "loading")
    return (
      <Card className="mx-auto max-w-xl">
        <LoadingBlock label={status.ai ? "Generando preguntas a tu medida…" : "Preparando el examen…"} />
        {status.ai && (
          <div className="flex justify-center pb-4">
            <Button variant="ghost" onClick={() => abortRef.current?.abort()}>
              Cancelar
            </Button>
          </div>
        )}
      </Card>
    );

  if (phase === "grading") return <Card className="mx-auto max-w-xl"><LoadingBlock label="Corrigiendo tus respuestas…" /></Card>;

  if (phase === "taking") {
    const q = questions[idx];
    const answered = answers.filter((a) => a !== null && a !== "").length;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={() => confirm("¿Abandonar el examen? No se guardará.") && reset()}>
            <ArrowLeft className="h-4 w-4" /> Salir
          </Button>
          <p className="text-sm text-muted">
            {finalSubject} · {topic}
          </p>
          <Badge tone="primary">
            {idx + 1}/{questions.length}
          </Badge>
        </div>
        <ProgressBar value={answered / questions.length} className="mb-6" />
        <AnimatePresence mode="wait">
          <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
            <Card className="p-6">
              <Badge tone="accent">{TYPE_LABEL[q.type]}</Badge>
              <h2 className="mt-3 font-display text-xl font-semibold leading-snug">{q.question}</h2>
              <div className="mt-5 flex flex-col gap-2.5">
                {q.type === "mcq" &&
                  q.options!.map((o, i) => (
                    <button
                      key={i}
                      onClick={() => setAnswers((a) => a.map((x, j) => (j === idx ? i : x)))}
                      className={cn("flex items-center gap-3 rounded-xl border p-3.5 text-left text-[15px] transition", answers[idx] === i ? "border-primary bg-primary/10 ring-2 ring-primary/20" : "border-border hover:border-primary/40 hover:bg-surface-2")}
                    >
                      <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold", answers[idx] === i ? "gradient-brand text-white" : "bg-surface-2 text-muted")}>{String.fromCharCode(65 + i)}</span>
                      {o}
                    </button>
                  ))}
                {q.type === "tf" && (
                  <div className="grid grid-cols-2 gap-3">
                    {[true, false].map((v) => (
                      <button
                        key={String(v)}
                        onClick={() => setAnswers((a) => a.map((x, j) => (j === idx ? v : x)))}
                        className={cn("rounded-xl border p-4 text-center font-semibold transition", answers[idx] === v ? "border-primary bg-primary/10 ring-2 ring-primary/20" : "border-border hover:bg-surface-2")}
                      >
                        {v ? "Verdadero" : "Falso"}
                      </button>
                    ))}
                  </div>
                )}
                {q.type === "open" && (
                  <textarea
                    className="input min-h-[140px] text-[15px]"
                    placeholder="Escribe tu respuesta con tus palabras…"
                    maxLength={5000}
                    value={(answers[idx] as string) ?? ""}
                    onChange={(e) => setAnswers((a) => a.map((x, j) => (j === idx ? e.target.value : x)))}
                    aria-label="Tu respuesta"
                  />
                )}
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
        <div className="mt-5 flex items-center justify-between gap-2">
          <Button variant="outline" onClick={() => setIdx(idx - 1)} disabled={idx === 0}>
            <ArrowLeft className="h-4 w-4" /> Anterior
          </Button>
          <div className="hidden gap-1.5 sm:flex">
            {questions.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)} aria-label={`Ir a la pregunta ${i + 1}`} className={cn("h-2.5 w-2.5 rounded-full transition", i === idx ? "w-6 bg-primary" : answers[i] !== null && answers[i] !== "" ? "bg-primary/50" : "bg-border")} />
            ))}
          </div>
          {idx < questions.length - 1 ? (
            <Button onClick={() => setIdx(idx + 1)}>
              Siguiente <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={finish}>
              <Check className="h-4 w-4" /> Entregar
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (phase === "results" && result) return <ResultView result={result} xp={xpGained} onRetry={() => start()} onNew={reset} onCards={() => failedToCards(result)} onAsk={(q) => router.push(`/tutor?subject=${encodeURIComponent(result.subject)}&q=${encodeURIComponent(q)}`)} />;

  if (viewing)
    return <ResultView result={viewing} onNew={() => setViewing(null)} onCards={() => failedToCards(viewing)} onAsk={(q) => router.push(`/tutor?subject=${encodeURIComponent(viewing.subject)}&q=${encodeURIComponent(q)}`)} backLabel="Volver al historial" />;

  // ── Configuración ──
  const subjectOptions = demoMode ? bank.map((b) => b.subject) : [...new Set([...(profile?.subjects ?? []), ...SUBJECTS])];
  const topicSuggestions = bank.find((b) => b.subject === finalSubject)?.topics ?? [];
  const errors = frequentErrors(snap, 6);

  return (
    <div>
      <PageHeader title="Generador de exámenes" subtitle="Practica con preguntas nuevas, recibe correcciones explicadas y detecta tus errores." icon={<ClipboardList className="h-5 w-5" />} actions={<Segmented value={tab} onChange={setTab} options={[{ value: "new", label: <><Sparkles className="h-4 w-4" /> Nuevo</> }, { value: "history", label: <><History className="h-4 w-4" /> Historial ({exams.length})</> }]} />} />

      {tab === "new" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="min-w-0 lg:col-span-2">
            <CardTitle icon={<Target className="h-5 w-5" />}>Configura tu examen</CardTitle>
            {demoMode && (
              <div className="mb-4 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs">
                <strong>Modo demostración:</strong> sin IA se usa un banco de preguntas revisadas (y generadores de matemáticas infinitos). Con IA podrás examinarte de cualquier asignatura y tema, incluso a partir de tus apuntes.
              </div>
            )}
            <form
              className="flex flex-col gap-4"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                start();
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Asignatura" error={formErrors.subject} htmlFor="subject">
                  <select id="subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
                    {!subject && <option value="">Elige…</option>}
                    {subjectOptions.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                    {!demoMode && <option value="__custom">Otra…</option>}
                  </select>
                  {subject === "__custom" && <input className="input mt-2" placeholder="Nombre de la asignatura" value={customSubject} maxLength={60} onChange={(e) => setCustomSubject(e.target.value)} />}
                </Field>
                <Field label="Tema" error={formErrors.topic} htmlFor="topic" hint={!demoMode ? "Sé concreto: «Ecuaciones de 2.º grado», «La célula animal»…" : undefined}>
                  {demoMode ? (
                    <select id="topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
                      {topicSuggestions.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  ) : (
                    <input id="topic" className="input" value={topic} maxLength={150} onChange={(e) => setTopic(e.target.value)} placeholder="¿De qué tema quieres examinarte?" list="topic-suggestions" />
                  )}
                  <datalist id="topic-suggestions">
                    {topicSuggestions.map((t) => (
                      <option key={t} value={t} />
                    ))}
                  </datalist>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="label">Dificultad</p>
                  <Segmented className="w-full" value={difficulty} onChange={setDifficulty} options={(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => ({ value: d, label: DIFFICULTY_LABEL[d] }))} />
                </div>
                <div>
                  <p className="label">Número de preguntas</p>
                  <Segmented className="w-full" value={String(count)} onChange={(v) => setCount(Number(v))} options={[5, 10, 15, 20].map((n) => ({ value: String(n), label: n }))} />
                </div>
              </div>

              <div>
                <p className="label">Tipos de pregunta</p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(TYPE_LABEL) as QuestionType[]).map((t) => (
                    <button
                      type="button"
                      key={t}
                      aria-pressed={types.includes(t)}
                      onClick={() => setTypes((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))}
                      className={cn("flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition", types.includes(t) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted")}
                    >
                      {types.includes(t) ? <CheckCircle2 className="h-4 w-4" /> : <CircleDashed className="h-4 w-4" />}
                      {TYPE_LABEL[t]}
                    </button>
                  ))}
                </div>
                {formErrors.types && <p className="mt-1 text-xs text-danger">{formErrors.types}</p>}
              </div>

              {!demoMode && (
                <>
                  <Field label="Basar en mis apuntes (opcional)" hint="Pega aquí tus apuntes y las preguntas saldrán de ellos." htmlFor="notes">
                    <textarea id="notes" className="input min-h-[90px]" maxLength={60000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pega tus apuntes…" />
                  </Field>
                  {weakConcepts.length > 0 && (
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm">
                      <input type="checkbox" className="mt-0.5 h-4 w-4" checked={reinforce} onChange={(e) => setReinforce(e.target.checked)} />
                      <span>
                        <strong>Reforzar mis errores frecuentes</strong>
                        <span className="block text-xs text-muted">Incluirá preguntas sobre: {weakConcepts.join(", ")}.</span>
                      </span>
                    </label>
                  )}
                </>
              )}

              {error && <ErrorBox message={error} onRetry={start} />}
              <Button type="submit" size="lg">
                <Sparkles className="h-5 w-5" /> Generar examen
              </Button>
            </form>
          </Card>

          <div className="flex min-w-0 flex-col gap-6">
            <Card>
              <CardTitle icon={<AlertTriangle className="h-5 w-5" />}>Errores frecuentes</CardTitle>
              {errors.length ? (
                <ul className="flex flex-col gap-2">
                  {errors.map((e) => (
                    <li key={e.subject + e.concept} className="rounded-xl bg-surface-2/60 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium">{e.concept}</p>
                        <Badge tone="danger">
                          {e.fails}/{e.total}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted">{e.subject}</p>
                      <button onClick={() => router.push(`/tutor?subject=${encodeURIComponent(e.subject)}&q=${encodeURIComponent(`No entiendo bien «${e.concept}». ¿Me lo explicas y me pones un ejercicio?`)}`)} className="mt-1.5 text-xs font-semibold text-primary hover:underline">
                        Pedir explicación →
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Cuando hagas exámenes, aquí aparecerán los conceptos que más se te resisten.</p>
              )}
            </Card>
            <Card>
              <CardTitle icon={<Trophy className="h-5 w-5" />}>Cómo se gana XP</CardTitle>
              <ul className="flex flex-col gap-1.5 text-sm text-muted">
                <li>✅ Respuesta correcta: <strong className="text-fg">+10 XP</strong></li>
                <li>🟡 Parcialmente correcta: <strong className="text-fg">+5 XP</strong></li>
                <li>🏆 Nota ≥ 8 (5+ preguntas): <strong className="text-fg">+20 XP</strong></li>
              </ul>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          {exams.length === 0 ? (
            <EmptyState icon={<History className="h-6 w-6" />} title="Todavía no has hecho exámenes" description="Tus resultados se guardarán aquí para que veas tu evolución." action={<Button onClick={() => setTab("new")}>Hacer mi primer examen</Button>} />
          ) : (
            <ul className="divide-y divide-border">
              {[...exams].reverse().map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold", e.score >= 8 ? "bg-success/10 text-success" : e.score >= 5 ? "bg-primary/10 text-primary" : "bg-danger/10 text-danger")}>{e.score.toFixed(1)}</div>
                  <button className="min-w-0 flex-1 text-left" onClick={() => setViewing(e)}>
                    <p className="flex items-center gap-2 truncate text-sm font-semibold">
                      {e.subject}: {e.topic} <DemoBadge show={!!e.demo} />
                    </p>
                    <p className="text-xs text-muted">
                      {relativeDay(dateKey(e.date))} · {e.questions.length} preguntas · {DIFFICULTY_LABEL[e.difficulty]} · {e.durationMin} min
                    </p>
                  </button>
                  <Button size="sm" variant="ghost" onClick={() => setViewing(e)}>
                    Revisar
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Eliminar resultado" onClick={() => confirm("¿Eliminar este resultado?") && deleteExam(e.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

function answerText(q: ExamQuestion, v: ExamAnswer["value"]): string {
  if (v === null || v === "") return "Sin responder";
  if (q.type === "mcq") return q.options![v as number] ?? "—";
  if (q.type === "tf") return v ? "Verdadero" : "Falso";
  return String(v);
}

function correctText(q: ExamQuestion): string {
  if (q.type === "mcq") return q.options![q.correctIndex!];
  if (q.type === "tf") return q.correctBool ? "Verdadero" : "Falso";
  return q.modelAnswer ?? "";
}

function ResultView({ result, xp, onRetry, onNew, onCards, onAsk, backLabel }: { result: ExamResult; xp?: number; onRetry?: () => void; onNew: () => void; onCards: () => void; onAsk: (q: string) => void; backLabel?: string }) {
  const correct = result.answers.filter((a) => a.verdict === "correct").length;
  const partial = result.answers.filter((a) => a.verdict === "partial").length;
  const msg = result.score >= 9 ? "¡Excelente! Dominas este tema." : result.score >= 7 ? "¡Muy bien! Repasa los fallos y será tuyo." : result.score >= 5 ? "Aprobado. Revisa las explicaciones para consolidar." : "Aún hay que reforzarlo. Las explicaciones te ayudarán.";
  return (
    <div className="mx-auto max-w-3xl">
      <Card className="relative overflow-hidden text-center">
        <div aria-hidden className="gradient-brand absolute -top-20 left-1/2 h-40 w-80 -translate-x-1/2 rounded-full opacity-20 blur-3xl" />
        <div className="relative flex flex-col items-center gap-3 py-4">
          <ProgressRing value={result.score / 10} size={130} stroke={11}>
            <div>
              <p className="font-display text-4xl font-bold">{result.score.toFixed(1)}</p>
              <p className="text-xs text-muted">sobre 10</p>
            </div>
          </ProgressRing>
          <h2 className="font-display text-2xl font-bold">{msg}</h2>
          <p className="text-sm text-muted">
            {result.subject} · {result.topic} · {correct} correctas{partial ? `, ${partial} parciales` : ""} de {result.questions.length}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {xp !== undefined && <Badge tone="accent">+{xp} XP</Badge>}
            <DemoBadge show={!!result.demo} />
            {result.source === "demo-bank" && !result.demo && <Badge>Banco de preguntas demo</Badge>}
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {onRetry && (
              <Button onClick={onRetry}>
                <RotateCcw className="h-4 w-4" /> Otro examen igual
              </Button>
            )}
            <Button variant="outline" onClick={onCards}>
              <Layers className="h-4 w-4" /> Fallos → flashcards
            </Button>
            <Button variant="ghost" onClick={onNew}>
              {backLabel ?? "Configurar otro"}
            </Button>
          </div>
        </div>
      </Card>

      <h3 className="mb-3 mt-8 font-display text-lg font-semibold">Revisión pregunta a pregunta</h3>
      <div className="flex flex-col gap-3">
        {result.questions.map((q, i) => {
          const a = result.answers[i];
          const Icon = a.verdict === "correct" ? CheckCircle2 : a.verdict === "partial" ? CircleDashed : XCircle;
          return (
            <Card key={q.id} className={cn("border-l-4", a.verdict === "correct" ? "border-l-success" : a.verdict === "partial" ? "border-l-warning" : "border-l-danger")}>
              <div className="flex items-start gap-3">
                <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", a.verdict === "correct" ? "text-success" : a.verdict === "partial" ? "text-warning" : "text-danger")} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">
                    Pregunta {i + 1} · {TYPE_LABEL[q.type]}
                    {q.concept ? ` · ${q.concept}` : ""}
                  </p>
                  <p className="mt-1 font-medium">{q.question}</p>
                  <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                    <div className="rounded-lg bg-surface-2/70 p-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Tu respuesta</p>
                      <p className="mt-0.5 whitespace-pre-wrap">{answerText(q, a.value)}</p>
                    </div>
                    {a.verdict !== "correct" && (
                      <div className="rounded-lg bg-success/10 p-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-success">{q.type === "open" ? "Respuesta modelo" : "Respuesta correcta"}</p>
                        <p className="mt-0.5">{correctText(q)}</p>
                      </div>
                    )}
                  </div>
                  {a.feedback && <p className="mt-3 rounded-lg border border-border p-2.5 text-sm"><strong>Corrección:</strong> {a.feedback}</p>}
                  <p className="mt-3 text-sm text-muted">
                    <strong className="text-fg">¿Por qué?</strong> {q.explanation}
                  </p>
                  {a.verdict !== "correct" && (
                    <button onClick={() => onAsk(`En un examen de ${result.subject} me preguntaron: «${q.question}». Respondí: «${answerText(q, a.value)}» y la respuesta correcta era «${correctText(q)}». ¿Por qué me equivoqué? Explícamelo y ponme un ejercicio parecido.`)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                      <Bot className="h-3.5 w-3.5" /> Explícamelo con el profesor IA
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function ExamsPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <ExamsInner />
    </Suspense>
  );
}
