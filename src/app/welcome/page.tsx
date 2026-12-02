"use client";

import { withBase } from "@/lib/utils";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bot, Check, ClipboardList, Cloud, Layers, LogIn, Sparkles, Trophy, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useStatus } from "@/lib/ai/client";
import { useHydrated } from "@/lib/hooks";
import { getSupabase } from "@/lib/supabase/client";
import { fetchRemote } from "@/lib/supabase/sync";
import { AVATARS, COURSES, LEVEL_LABEL, SUBJECTS } from "@/lib/constants";
import type { ExplanationLevel, Profile } from "@/lib/types";
import { Button, ErrorBox, Field, Segmented } from "@/components/ui";
import { ThemeSync, StatusLoader } from "@/components/shell/services";
import { cn } from "@/lib/utils";
import { toast } from "@/components/toast";

type Mode = "choose" | "signup" | "login" | "onboard";

export default function WelcomePage() {
  const router = useRouter();
  const { profile, setProfile, loadDemo, importData } = useStore();
  const hydrated = useHydrated();
  const status = useStatus();
  const [mode, setMode] = useState<Mode>("choose");
  const [step, setStep] = useState(0);

  // Perfil
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [course, setCourse] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [customSubject, setCustomSubject] = useState("");
  const [level, setLevel] = useState<ExplanationLevel>("intermedio");
  const [dailyGoalXp, setDailyGoalXp] = useState(50);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(30);
  const [weeklyGoalDays, setWeeklyGoalDays] = useState(5);
  const [goals, setGoals] = useState("");
  const [withDemo, setWithDemo] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Cuenta
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (hydrated && profile) router.replace("/");
  }, [hydrated, profile, router]);

  const validateStep = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (name.trim().length < 2) e.name = "Escribe al menos 2 letras.";
      if (name.trim().length > 40) e.name = "Máximo 40 caracteres.";
    }
    if (step === 1) {
      if (!course) e.course = "Elige tu curso.";
      if (subjects.length === 0) e.subjects = "Selecciona al menos una asignatura.";
    }
    if (step === 2) {
      if (dailyGoalMinutes < 5 || dailyGoalMinutes > 600) e.minutes = "Entre 5 y 600 minutos.";
      if (!consent) e.consent = "Necesitamos tu confirmación para continuar.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const finish = () => {
    if (!validateStep()) return;
    const p: Profile = {
      name: name.trim(),
      avatar,
      course,
      subjects,
      level,
      dailyGoalXp,
      dailyGoalMinutes,
      weeklyGoalDays,
      goals: goals.trim(),
      createdAt: new Date().toISOString(),
    };
    setProfile(p);
    if (withDemo) loadDemo();
    toast.success(`¡Bienvenido/a, ${p.name}!`, "Tu espacio de estudio está listo.");
    router.replace("/");
  };

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const doAuth = async (kind: "signup" | "login") => {
    setAuthError("");
    if (!validEmail) return setAuthError("Introduce un correo electrónico válido.");
    if (password.length < 8) return setAuthError("La contraseña debe tener al menos 8 caracteres.");
    const sb = getSupabase();
    if (!sb) return setAuthError("Las cuentas en la nube no están configuradas.");
    setAuthLoading(true);
    try {
      if (kind === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          toast.info("Revisa tu correo", "Te hemos enviado un enlace para confirmar la cuenta. Mientras, puedes configurar tu perfil.");
        }
        setMode("onboard");
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const remote = await fetchRemote(data.user.id);
        if (remote?.data?.profile) {
          importData({ ...remote.data, updatedAt: remote.updated_at });
          toast.success("Sesión iniciada", "Tu progreso se ha cargado desde la nube.");
          router.replace("/");
        } else {
          toast.info("Sesión iniciada", "Completa tu perfil para empezar.");
          setMode("onboard");
        }
      }
    } catch (e) {
      const msg = (e as Error).message;
      setAuthError(/invalid login/i.test(msg) ? "Correo o contraseña incorrectos." : /registered/i.test(msg) ? "Ese correo ya tiene cuenta. Inicia sesión." : msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const toggleSubject = (s: string) => setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  const addCustom = () => {
    const s = customSubject.trim();
    if (s.length < 2) return;
    if (!subjects.includes(s)) setSubjects([...subjects, s]);
    setCustomSubject("");
  };

  const steps = ["Tú", "Estudios", "Objetivos"];

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <ThemeSync />
      <StatusLoader />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/4 h-[480px] w-[480px] rounded-full bg-primary/20 blur-[140px]" />
        <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-accent/20 blur-[140px]" />
      </div>

      <div className="mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-4 pb-10 pt-[calc(env(safe-area-inset-top)+2.5rem)] sm:px-6 lg:grid-cols-2">
        {/* Presentación */}
        <div className="hidden lg:block">
          <div className="mb-6 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase("/icon.svg")} alt="" className="h-12 w-12 rounded-2xl shadow-glow" />
            <span className="font-display text-2xl font-bold">STUDY<span className="gradient-text">VERSE</span></span>
          </div>
          <h1 className="font-display text-5xl font-bold leading-tight tracking-tight">
            Tu profesor particular, <span className="gradient-text">disponible siempre.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">Explicaciones a tu medida, exámenes de práctica, flashcards inteligentes y un plan para llegar preparado a cada examen.</p>
          <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
            {[
              { icon: Bot, t: "Profesor IA", d: "Explica paso a paso" },
              { icon: ClipboardList, t: "Exámenes", d: "Con corrección y feedback" },
              { icon: Layers, t: "Flashcards", d: "Repetición espaciada" },
              { icon: Trophy, t: "Gamificación", d: "XP por aprender de verdad" },
            ].map(({ icon: I, t, d }) => (
              <div key={t} className="card flex items-start gap-3 p-3">
                <I className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">{t}</p>
                  <p className="text-xs text-muted">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel */}
        <div className="card mx-auto w-full max-w-lg p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {mode === "choose" && (
              <motion.div key="choose" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="mb-6 flex items-center gap-3 lg:hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={withBase("/icon.svg")} alt="" className="h-10 w-10 rounded-xl" />
                  <span className="font-display text-xl font-bold">STUDY<span className="gradient-text">VERSE</span></span>
                </div>
                <h2 className="font-display text-2xl font-bold">¡Hola! Vamos a empezar</h2>
                <p className="mt-1 text-sm text-muted">Configura tu perfil en menos de un minuto.</p>
                <div className="mt-6 flex flex-col gap-3">
                  {status.supabase ? (
                    <>
                      <Button size="lg" onClick={() => setMode("signup")}>
                        <UserPlus className="h-5 w-5" /> Crear una cuenta
                      </Button>
                      <Button size="lg" variant="outline" onClick={() => setMode("login")}>
                        <LogIn className="h-5 w-5" /> Ya tengo cuenta
                      </Button>
                      <Button variant="ghost" onClick={() => setMode("onboard")}>
                        Continuar sin cuenta (solo en este dispositivo)
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="lg" onClick={() => setMode("onboard")}>
                        <Sparkles className="h-5 w-5" /> Empezar
                      </Button>
                      <p className="flex items-start gap-2 rounded-xl bg-surface-2 p-3 text-xs text-muted">
                        <Cloud className="mt-0.5 h-4 w-4 shrink-0" />
                        Tu progreso se guardará en este navegador. Para tener cuentas y sincronizar entre dispositivos, configura Supabase (ver README).
                      </p>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {(mode === "signup" || mode === "login") && (
              <motion.form
                key="auth"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  doAuth(mode);
                }}
                className="flex flex-col gap-4"
                noValidate
              >
                <button type="button" onClick={() => setMode("choose")} className="flex w-fit items-center gap-1 text-sm text-muted hover:text-fg">
                  <ArrowLeft className="h-4 w-4" /> Volver
                </button>
                <h2 className="font-display text-2xl font-bold">{mode === "signup" ? "Crea tu cuenta" : "Inicia sesión"}</h2>
                <Field label="Correo electrónico" htmlFor="email">
                  <input id="email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
                </Field>
                <Field label="Contraseña" htmlFor="password" hint="Mínimo 8 caracteres.">
                  <input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
                </Field>
                {authError && <ErrorBox message={authError} />}
                {mode === "signup" && (
                  <p className="text-xs text-muted">
                    Al crear la cuenta confirmas que tienes 14 años o más (o permiso de tu madre, padre o tutor) y aceptas los{" "}
                    <a href={withBase("/terminos")} target="_blank" className="text-primary underline">términos</a> y la{" "}
                    <a href={withBase("/privacidad")} target="_blank" className="text-primary underline">privacidad</a>.
                  </p>
                )}
                <Button type="submit" size="lg" loading={authLoading}>
                  {mode === "signup" ? "Crear cuenta" : "Entrar"}
                </Button>
                <button type="button" className="text-sm text-primary hover:underline" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
                  {mode === "signup" ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Créala"}
                </button>
              </motion.form>
            )}

            {mode === "onboard" && (
              <motion.div key="onboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                {/* Pasos */}
                <div className="mb-6 flex items-center gap-2">
                  {steps.map((s, i) => (
                    <div key={s} className="flex flex-1 flex-col gap-1.5">
                      <div className={cn("h-1.5 rounded-full transition-all", i <= step ? "gradient-brand" : "bg-surface-2")} />
                      <span className={cn("text-[11px] font-medium", i <= step ? "text-fg" : "text-muted")}>{s}</span>
                    </div>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="flex flex-col gap-5">
                    {step === 0 && (
                      <>
                        <div>
                          <h2 className="font-display text-2xl font-bold">¿Cómo te llamas?</h2>
                          <p className="text-sm text-muted">Así personalizamos tu experiencia.</p>
                        </div>
                        <Field label="Nombre" error={errors.name} htmlFor="name">
                          <input id="name" className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" autoFocus onKeyDown={(e) => e.key === "Enter" && validateStep() && setStep(1)} />
                        </Field>
                        <div>
                          <p className="label">Elige un avatar</p>
                          <div className="grid grid-cols-6 gap-2">
                            {AVATARS.map((a) => (
                              <button key={a} type="button" onClick={() => setAvatar(a)} className={cn("flex aspect-square items-center justify-center rounded-xl border text-2xl transition", avatar === a ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-border hover:bg-surface-2")} aria-label={`Avatar ${a}`} aria-pressed={avatar === a}>
                                {a}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {step === 1 && (
                      <>
                        <div>
                          <h2 className="font-display text-2xl font-bold">Tus estudios</h2>
                          <p className="text-sm text-muted">Podrás cambiarlo cuando quieras en tu perfil.</p>
                        </div>
                        <Field label="Curso académico" error={errors.course} htmlFor="course">
                          <select id="course" className="input" value={course} onChange={(e) => setCourse(e.target.value)}>
                            <option value="">Selecciona…</option>
                            {COURSES.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        </Field>
                        <div>
                          <p className="label">Asignaturas</p>
                          <div className="flex flex-wrap gap-2">
                            {[...SUBJECTS, ...subjects.filter((s) => !SUBJECTS.includes(s))].map((s) => (
                              <button key={s} type="button" onClick={() => toggleSubject(s)} className={cn("flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition", subjects.includes(s) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted hover:text-fg")} aria-pressed={subjects.includes(s)}>
                                {subjects.includes(s) && <Check className="h-3.5 w-3.5" />}
                                {s}
                              </button>
                            ))}
                          </div>
                          <div className="mt-3 flex gap-2">
                            <input className="input" placeholder="Otra asignatura…" value={customSubject} maxLength={40} onChange={(e) => setCustomSubject(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())} />
                            <Button variant="secondary" type="button" onClick={addCustom}>
                              Añadir
                            </Button>
                          </div>
                          {errors.subjects && <p className="mt-1 text-xs text-danger">{errors.subjects}</p>}
                        </div>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <div>
                          <h2 className="font-display text-2xl font-bold">Tus objetivos</h2>
                          <p className="text-sm text-muted">Metas realistas = constancia.</p>
                        </div>
                        <div>
                          <p className="label">Meta diaria de XP</p>
                          <Segmented
                            className="w-full"
                            value={String(dailyGoalXp)}
                            onChange={(v) => setDailyGoalXp(Number(v))}
                            options={[
                              { value: "30", label: "30 · Suave" },
                              { value: "50", label: "50 · Normal" },
                              { value: "80", label: "80 · Serio" },
                              { value: "120", label: "120 · Intenso" },
                            ]}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="Minutos al día" error={errors.minutes} htmlFor="mins">
                            <input id="mins" type="number" min={5} max={600} className="input" value={dailyGoalMinutes} onChange={(e) => setDailyGoalMinutes(Number(e.target.value))} />
                          </Field>
                          <Field label="Días por semana" htmlFor="days">
                            <select id="days" className="input" value={weeklyGoalDays} onChange={(e) => setWeeklyGoalDays(Number(e.target.value))}>
                              {[2, 3, 4, 5, 6, 7].map((d) => (
                                <option key={d} value={d}>
                                  {d} días
                                </option>
                              ))}
                            </select>
                          </Field>
                        </div>
                        <Field label="¿Cómo prefieres las explicaciones?" htmlFor="lvl">
                          <select id="lvl" className="input" value={level} onChange={(e) => setLevel(e.target.value as ExplanationLevel)}>
                            {Object.entries(LEVEL_LABEL).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </Field>
                        <Field label="Tu gran objetivo (opcional)" htmlFor="goals">
                          <textarea id="goals" className="input min-h-[70px]" maxLength={300} value={goals} onChange={(e) => setGoals(e.target.value)} placeholder="Ej.: aprobar Matemáticas con un 7, preparar la selectividad…" />
                        </Field>
                        <div>
                          <label className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm", errors.consent ? "border-danger" : "border-border")}>
                            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--primary))]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                            <span>
                              Tengo <strong>14 años o más</strong>, o mi madre, padre o tutor me ha dado permiso, y acepto los{" "}
                              <a href={withBase("/terminos")} target="_blank" className="text-primary underline">términos</a> y la{" "}
                              <a href={withBase("/privacidad")} target="_blank" className="text-primary underline">política de privacidad</a>.
                            </span>
                          </label>
                          {errors.consent && <p className="mt-1 text-xs text-danger">{errors.consent}</p>}
                        </div>
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm">
                          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--primary))]" checked={withDemo} onChange={(e) => setWithDemo(e.target.checked)} />
                          <span>
                            <strong>Cargar datos de demostración</strong>
                            <span className="block text-xs text-muted">Para ver la app llena de ejemplo. Irán marcados como DEMO y podrás borrarlos con un clic.</span>
                          </span>
                        </label>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 flex justify-between gap-3">
                  <Button variant="ghost" onClick={() => (step === 0 ? setMode("choose") : setStep(step - 1))}>
                    <ArrowLeft className="h-4 w-4" /> Atrás
                  </Button>
                  {step < 2 ? (
                    <Button onClick={() => validateStep() && setStep(step + 1)}>
                      Siguiente <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button onClick={finish}>
                      <Sparkles className="h-4 w-4" /> Empezar a estudiar
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
