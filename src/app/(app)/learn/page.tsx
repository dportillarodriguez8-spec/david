"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, Clock, Compass, Lightbulb, Quote, Sparkles, Star, Wand2, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { aiGenerate, useStatus } from "@/lib/ai/client";
import { CATEGORIES, LESSONS, categoryName, lessonOfTheDay } from "@/lib/content/lessons";
import { lessonXp } from "@/lib/gamification";
import type { Lesson, LessonCategory } from "@/lib/types";
import { cn, uid } from "@/lib/utils";
import { Badge, Button, Card, ErrorBox, LoadingBlock, PageHeader, ProgressBar } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { toast } from "@/components/toast";

function LearnInner() {
  const params = useSearchParams();
  const router = useRouter();
  const status = useStatus();
  const { lessonProgress, generatedLessons, addGeneratedLesson } = useStore();
  const allLessons = useMemo(() => [...LESSONS, ...generatedLessons], [generatedLessons]);
  const [openId, setOpenId] = useState<string | null>(params.get("lesson"));
  const [category, setCategory] = useState<LessonCategory | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  const daily = lessonOfTheDay();
  const lesson = allLessons.find((l) => l.id === openId);

  const generate = async (cat: LessonCategory) => {
    setGenError("");
    setGenerating(true);
    try {
      const avoid = allLessons.filter((l) => l.category === cat).map((l) => l.title);
      const out = await aiGenerate<Omit<Lesson, "id" | "category" | "minutes">>({ task: "lesson", category: categoryName(cat), avoid });
      const l: Lesson = {
        ...out,
        quiz: out.quiz.filter((q) => q.options.length >= 2).map((q) => ({ ...q, correctIndex: Math.max(0, Math.min(q.correctIndex, q.options.length - 1)) })),
        id: `${cat}-ia-${uid()}`,
        category: cat,
        minutes: 5,
        generated: true,
      };
      addGeneratedLesson(l);
      setOpenId(l.id);
      toast.success("Lección nueva creada");
    } catch (e) {
      setGenError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  if (lesson) return <LessonView lesson={lesson} onBack={() => { setOpenId(null); router.replace("/learn"); }} onNext={() => {
    const list = allLessons.filter((l) => l.category === lesson.category);
    const next = list.find((l) => !lessonProgress[l.id] && l.id !== lesson.id) ?? allLessons.find((l) => !lessonProgress[l.id] && l.id !== lesson.id);
    if (next) setOpenId(next.id);
    else toast.info("¡Has completado todas las lecciones disponibles!", status.ai ? "Genera nuevas con IA." : undefined);
  }} />;

  const completedCount = Object.keys(lessonProgress).length;

  return (
    <div>
      <PageHeader title="Aprende cosas nuevas" subtitle="Una pequeña lección cada día sobre ciencia, historia, tecnología y mucho más." icon={<Lightbulb className="h-5 w-5" />} actions={<Badge tone="primary">{completedCount} lecciones completadas</Badge>} />

      {/* Lección del día */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="relative mb-8 overflow-hidden p-6 sm:p-8">
          <div aria-hidden className="gradient-brand absolute inset-y-0 right-0 w-1/2 opacity-10 [mask-image:linear-gradient(to_left,black,transparent)]" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <Badge tone="accent"><Star className="h-3 w-3" /> Lección del día</Badge>
                <Badge>{categoryName(daily.category)}</Badge>
                {lessonProgress[daily.id] && <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> Completada</Badge>}
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">{daily.title}</h2>
              <p className="mt-2 text-muted">{daily.hook}</p>
            </div>
            <Button size="lg" onClick={() => setOpenId(daily.id)}>
              {lessonProgress[daily.id] ? "Repasar" : "Empezar"} <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Categorías */}
      <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold"><Compass className="h-5 w-5 text-primary" /> Explora por categorías</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CATEGORIES.map((c, i) => {
          const list = allLessons.filter((l) => l.category === c.id);
          const done = list.filter((l) => lessonProgress[l.id]).length;
          return (
            <motion.button key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} whileHover={{ y: -3 }} onClick={() => setCategory(category === c.id ? null : c.id)} className={cn("card flex flex-col items-start gap-3 p-4 text-left transition", category === c.id ? "border-primary ring-2 ring-primary/20" : "hover:border-primary/40")}>
              <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white", c.color)}><Icon name={c.icon} className="h-5 w-5" /></span>
              <span className="text-sm font-semibold">{c.name}</span>
              <span className="w-full">
                <ProgressBar value={list.length ? done / list.length : 0} className="h-1.5" />
                <span className="mt-1 block text-[11px] text-muted">{done}/{list.length} lecciones</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {category && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold">{categoryName(category)}</h3>
            {status.ai ? (
              <Button variant="outline" onClick={() => generate(category)} loading={generating}><Wand2 className="h-4 w-4" /> Generar lección nueva con IA</Button>
            ) : (
              <span className="text-xs text-muted">Con IA podrás generar lecciones nuevas ilimitadas.</span>
            )}
          </div>
          {genError && <div className="mb-3"><ErrorBox message={genError} onRetry={() => generate(category)} /></div>}
          {generating && <Card className="mb-3"><LoadingBlock label="Creando una lección nueva para ti…" /></Card>}
          <div className="grid gap-3 sm:grid-cols-2">
            {allLessons.filter((l) => l.category === category).map((l) => (
              <button key={l.id} onClick={() => setOpenId(l.id)} className="card flex items-start gap-3 p-4 text-left transition hover:border-primary/40">
                <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", lessonProgress[l.id] ? "bg-success/15 text-success" : "bg-surface-2 text-muted")}>
                  {lessonProgress[l.id] ? <CheckCircle2 className="h-4 w-4" /> : <Lightbulb className="h-4 w-4" />}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{l.title}</span>
                  <span className="line-clamp-2 block text-sm text-muted">{l.hook}</span>
                  <span className="mt-1 flex items-center gap-2 text-[11px] text-muted">
                    <Clock className="h-3 w-3" /> {l.minutes} min
                    {l.generated && <Badge tone="primary">IA</Badge>}
                    {lessonProgress[l.id] && <span>· {lessonProgress[l.id].correct}/{lessonProgress[l.id].total} en la prueba</span>}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function LessonView({ lesson, onBack, onNext }: { lesson: Lesson; onBack: () => void; onNext: () => void }) {
  const router = useRouter();
  const { lessonProgress, completeLesson, addActivity } = useStore();
  const [answers, setAnswers] = useState<(number | null)[]>(lesson.quiz.map(() => null));
  const [finished, setFinished] = useState(false);
  const startRef = useRef(Date.now());
  const already = lessonProgress[lesson.id];
  const correct = answers.filter((a, i) => a === lesson.quiz[i].correctIndex).length;
  const allAnswered = answers.every((a) => a !== null);

  const finish = () => {
    const minutes = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
    const xp = already ? 0 : lessonXp(correct);
    completeLesson(lesson.id, { completedAt: new Date().toISOString(), correct, total: lesson.quiz.length });
    addActivity({ type: "lesson", minutes, correct, total: lesson.quiz.length, xp, label: `Lección: ${lesson.title}` });
    setFinished(true);
    toast.success(xp ? `¡Lección completada! +${xp} XP` : "Lección repasada", already ? "La XP de una lección solo se gana la primera vez." : undefined);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <button onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> Volver a Aprende</button>
      <motion.article initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{categoryName(lesson.category)}</Badge>
            <Badge><Clock className="h-3 w-3" /> {lesson.minutes} min</Badge>
            {lesson.generated && <Badge tone="primary">Generada con IA</Badge>}
            {already && <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> Completada</Badge>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
          <p className="mt-3 flex items-start gap-2 text-lg text-muted"><Quote className="mt-1 h-5 w-5 shrink-0 text-accent" />{lesson.hook}</p>
        </header>

        <Card className="flex flex-col gap-4 text-[16px] leading-relaxed">
          {lesson.explanation.map((p, i) => <p key={i}>{p}</p>)}
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-display font-semibold"><Sparkles className="h-5 w-5 text-primary" /> Ejemplos</h2>
            <ul className="flex flex-col gap-2">{lesson.examples.map((e, i) => <li key={i} className="rounded-lg bg-surface-2/60 p-3 text-sm">{e}</li>)}</ul>
          </Card>
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-display font-semibold"><Lightbulb className="h-5 w-5 text-warning" /> ¿Sabías que…?</h2>
            <ul className="flex flex-col gap-2">{lesson.curiosities.map((e, i) => <li key={i} className="rounded-lg bg-warning/10 p-3 text-sm">{e}</li>)}</ul>
          </Card>
        </div>

        <Card>
          <h2 className="mb-1 font-display text-lg font-semibold">Prueba final</h2>
          <p className="mb-4 text-sm text-muted">Comprueba lo que has aprendido. +15 XP por completar y +5 XP por acierto (solo la primera vez).</p>
          <div className="flex flex-col gap-5">
            {lesson.quiz.map((q, qi) => (
              <div key={qi}>
                <p className="mb-2 font-medium">{qi + 1}. {q.question}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, oi) => {
                    const chosen = answers[qi] === oi;
                    const show = finished;
                    const isCorrect = oi === q.correctIndex;
                    return (
                      <button
                        key={oi}
                        disabled={finished}
                        onClick={() => setAnswers(answers.map((a, j) => (j === qi ? oi : a)))}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border p-3 text-left text-sm transition",
                          show && isCorrect ? "border-success bg-success/10" : show && chosen ? "border-danger bg-danger/10" : chosen ? "border-primary bg-primary/10" : "border-border hover:bg-surface-2",
                        )}
                      >
                        {show && isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : show && chosen ? <XCircle className="h-4 w-4 shrink-0 text-danger" /> : <span className={cn("h-4 w-4 shrink-0 rounded-full border-2", chosen ? "border-primary bg-primary" : "border-border")} />}
                        {o}
                      </button>
                    );
                  })}
                </div>
                {finished && <p className="mt-2 text-sm text-muted"><strong className="text-fg">Explicación:</strong> {q.explanation}</p>}
              </div>
            ))}
          </div>
          {!finished ? (
            <Button className="mt-6 w-full" size="lg" disabled={!allAnswered} onClick={finish}>{allAnswered ? "Comprobar respuestas" : "Responde todas las preguntas"}</Button>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
              <p className="font-display text-2xl font-bold">{correct}/{lesson.quiz.length} correctas</p>
              <p className="mt-1 text-sm text-muted">{correct === lesson.quiz.length ? "¡Perfecto!" : "¡Bien! Repasa las explicaciones de las que fallaste."}</p>
            </motion.div>
          )}
        </Card>

        {finished && (
          <Card className="border-accent/30 bg-accent/5">
            <h2 className="mb-2 flex items-center gap-2 font-display font-semibold"><Compass className="h-5 w-5 text-accent" /> Para seguir aprendiendo</h2>
            <p>{lesson.recommendation}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={onNext}>Siguiente lección <ArrowRight className="h-4 w-4" /></Button>
              <Button variant="outline" onClick={() => router.push(`/tutor?q=${encodeURIComponent(`Acabo de leer una lección sobre «${lesson.title}». ¿Me cuentas algo más interesante sobre esto?`)}`)}><Bot className="h-4 w-4" /> Profundizar con el profesor</Button>
            </div>
          </Card>
        )}
      </motion.article>
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <LearnInner />
    </Suspense>
  );
}
