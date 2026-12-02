"use client";

import { withBase } from "@/lib/utils";

import { Check, Cloud, CloudOff, Database, Download, FlaskConical, KeyRound, LogIn, LogOut, Monitor, Moon, Palette, RefreshCw, Save, Sun, Trash2, Upload, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { hasDemoData, pickData, useStore } from "@/lib/store";
import { useStatus } from "@/lib/ai/client";
import { getSupabase } from "@/lib/supabase/client";
import { fetchRemote, pushRemote } from "@/lib/supabase/sync";
import { useCloud } from "@/components/shell/services";
import { AVATARS, COURSES, LEVEL_LABEL, SUBJECTS } from "@/lib/constants";
import type { ExplanationLevel, Profile } from "@/lib/types";
import { cn, downloadJSON, relativeDay, dateKey, todayKey } from "@/lib/utils";
import { Badge, Button, Card, CardTitle, ErrorBox, Field, Modal, PageHeader, Segmented } from "@/components/ui";
import { toast } from "@/components/toast";

export default function ProfilePage() {
  const router = useRouter();
  const state = useStore();
  const { profile, updateProfile, theme, setTheme, loadDemo, clearDemo, resetAll, importData } = state;
  const status = useStatus();
  const cloud = useCloud();
  const [form, setForm] = useState<Profile | null>(profile);
  const [custom, setCustom] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  // Cuenta
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => setForm(profile), [profile]);
  if (!form) return null;

  const dirty = JSON.stringify(form) !== JSON.stringify(profile);

  const save = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2 || form.name.trim().length > 40) e.name = "Entre 2 y 40 caracteres.";
    if (!form.course) e.course = "Elige tu curso.";
    if (!form.subjects.length) e.subjects = "Selecciona al menos una asignatura.";
    if (form.dailyGoalXp < 10 || form.dailyGoalXp > 1000) e.xp = "Entre 10 y 1000 XP.";
    if (form.dailyGoalMinutes < 5 || form.dailyGoalMinutes > 600) e.min = "Entre 5 y 600 minutos.";
    setErrors(e);
    if (Object.keys(e).length) return toast.error("Revisa los campos marcados");
    updateProfile({ ...form, name: form.name.trim(), goals: form.goals.trim() });
    toast.success("Perfil guardado");
  };

  const toggleSubject = (s: string) => setForm({ ...form, subjects: form.subjects.includes(s) ? form.subjects.filter((x) => x !== s) : [...form.subjects, s] });

  const doAuth = async () => {
    setAuthError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setAuthError("Correo no válido.");
    if (password.length < 8) return setAuthError("La contraseña debe tener al menos 8 caracteres.");
    const sb = getSupabase();
    if (!sb) return;
    setAuthLoading(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) throw error;
        toast.success("Cuenta creada", data.session ? "Tu progreso se sincronizará automáticamente." : "Confirma tu correo para activar la sincronización.");
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Sesión iniciada", "Sincronizando tu progreso…");
      }
      setPassword("");
    } catch (e) {
      const msg = (e as Error).message;
      setAuthError(/invalid login/i.test(msg) ? "Correo o contraseña incorrectos." : msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const syncNow = async () => {
    if (!cloud.userId) return;
    setSyncing(true);
    try {
      const remote = await fetchRemote(cloud.userId);
      const local = pickData(useStore.getState());
      if (remote && new Date(remote.updated_at) > new Date(local.updatedAt)) {
        importData({ ...remote.data, focus: local.focus, updatedAt: remote.updated_at });
        toast.success("Datos descargados de la nube");
      } else {
        await pushRemote(cloud.userId, local);
        toast.success("Datos subidos a la nube");
      }
      useCloud.getState().set({ status: "synced", lastSync: new Date().toISOString(), error: null });
    } catch (e) {
      toast.error("Error al sincronizar", (e as Error).message);
    } finally {
      setSyncing(false);
    }
  };

  const signOut = async () => {
    await getSupabase()?.auth.signOut();
    toast.info("Sesión cerrada", "Tus datos siguen guardados en este dispositivo.");
  };

  const deleteAccount = async () => {
    const sb = getSupabase();
    if (!sb) return;
    setDeleting(true);
    try {
      const { error } = await sb.rpc("delete_my_account");
      if (error) throw error;
      await sb.auth.signOut();
      resetAll();
      setDeleteOpen(false);
      toast.success("Cuenta eliminada", "Se han borrado tu cuenta y todos tus datos.");
      router.replace("/welcome");
    } catch (e) {
      toast.error("No se pudo eliminar la cuenta", `${(e as Error).message}. Si el problema continúa, sigue los pasos de /eliminar-cuenta.`);
    } finally {
      setDeleting(false);
    }
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const payload = data?.state ?? data;
      if (!payload || typeof payload !== "object" || !payload.profile || !Array.isArray(payload.activities)) throw new Error("El archivo no es una copia de seguridad válida de STUDYVERSE.");
      if (!confirm("Esto reemplazará todos tus datos actuales por los del archivo. ¿Continuar?")) return;
      importData(payload);
      toast.success("Copia de seguridad restaurada");
    } catch (e) {
      toast.error("No se pudo importar", (e as Error).message);
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  const demo = hasDemoData(state);

  return (
    <div>
      <PageHeader title="Perfil" subtitle="Personaliza tu experiencia, gestiona tu cuenta y tus datos." icon={<UserRound className="h-5 w-5" />} actions={dirty ? <Button onClick={save}><Save className="h-4 w-4" /> Guardar cambios</Button> : undefined} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <Card>
            <CardTitle icon={<UserRound className="h-5 w-5" />}>Datos personales</CardTitle>
            <form className="flex flex-col gap-4" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
              <div className="flex flex-wrap gap-2">
                {AVATARS.map((a) => (
                  <button type="button" key={a} onClick={() => setForm({ ...form, avatar: a })} className={cn("flex h-11 w-11 items-center justify-center rounded-xl border text-2xl transition", form.avatar === a ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-border hover:bg-surface-2")} aria-label={`Avatar ${a}`} aria-pressed={form.avatar === a}>{a}</button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nombre" error={errors.name} htmlFor="p-name"><input id="p-name" className="input" maxLength={40} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="Curso académico" error={errors.course} htmlFor="p-course">
                  <select id="p-course" className="input" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                    {COURSES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <div>
                <p className="label">Asignaturas</p>
                <div className="flex flex-wrap gap-2">
                  {[...new Set([...SUBJECTS, ...form.subjects])].map((s) => (
                    <button type="button" key={s} onClick={() => toggleSubject(s)} aria-pressed={form.subjects.includes(s)} className={cn("flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition", form.subjects.includes(s) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted hover:text-fg")}>
                      {form.subjects.includes(s) && <Check className="h-3.5 w-3.5" />}{s}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input className="input" placeholder="Añadir otra asignatura…" maxLength={40} value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (custom.trim().length >= 2 && !form.subjects.includes(custom.trim())) setForm({ ...form, subjects: [...form.subjects, custom.trim()] }); setCustom(""); } }} />
                  <Button type="button" variant="secondary" onClick={() => { if (custom.trim().length >= 2 && !form.subjects.includes(custom.trim())) setForm({ ...form, subjects: [...form.subjects, custom.trim()] }); setCustom(""); }}>Añadir</Button>
                </div>
                {errors.subjects && <p className="mt-1 text-xs text-danger">{errors.subjects}</p>}
              </div>
            </form>
          </Card>

          <Card>
            <CardTitle icon={<KeyRound className="h-5 w-5" />}>Objetivos y aprendizaje</CardTitle>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Meta diaria de XP" error={errors.xp} htmlFor="p-xp"><input id="p-xp" type="number" className="input" min={10} max={1000} value={form.dailyGoalXp} onChange={(e) => setForm({ ...form, dailyGoalXp: Number(e.target.value) })} /></Field>
              <Field label="Minutos al día" error={errors.min} htmlFor="p-min"><input id="p-min" type="number" className="input" min={5} max={600} value={form.dailyGoalMinutes} onChange={(e) => setForm({ ...form, dailyGoalMinutes: Number(e.target.value) })} /></Field>
              <Field label="Días por semana" htmlFor="p-days">
                <select id="p-days" className="input" value={form.weeklyGoalDays} onChange={(e) => setForm({ ...form, weeklyGoalDays: Number(e.target.value) })}>
                  {[2, 3, 4, 5, 6, 7].map((d) => <option key={d} value={d}>{d} días</option>)}
                </select>
              </Field>
            </div>
            <div className="mt-4 flex flex-col gap-4">
              <Field label="Nivel de las explicaciones del profesor" htmlFor="p-lvl">
                <select id="p-lvl" className="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value as ExplanationLevel })}>
                  {Object.entries(LEVEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </Field>
              <Field label="Mis objetivos" htmlFor="p-goals"><textarea id="p-goals" className="input min-h-[70px]" maxLength={300} value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} placeholder="¿Qué quieres conseguir este curso?" /></Field>
              <Button className="self-start" onClick={save} disabled={!dirty}><Save className="h-4 w-4" /> Guardar cambios</Button>
            </div>
          </Card>

          <Card id="conexiones">
            <CardTitle icon={<KeyRound className="h-5 w-5" />}>Conexiones</CardTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className={cn("rounded-xl border p-4", status.ai ? "border-success/30 bg-success/5" : "border-warning/30 bg-warning/5")}>
                <p className="flex items-center gap-2 font-semibold">{status.ai ? <Check className="h-4 w-4 text-success" /> : <FlaskConical className="h-4 w-4 text-warning" />} Inteligencia artificial</p>
                <p className="mt-1 text-sm text-muted">{status.ai ? `Conectada: ${status.provider ?? "IA"} (modelo ${status.model}). El profesor, los exámenes, los resúmenes y las flashcards usan IA.` : "No configurada: la app funciona en modo demostración."}</p>
              </div>
              <div className={cn("rounded-xl border p-4", status.supabase ? "border-success/30 bg-success/5" : "border-border")}>
                <p className="flex items-center gap-2 font-semibold">{status.supabase ? <Cloud className="h-4 w-4 text-success" /> : <CloudOff className="h-4 w-4 text-muted" />} Cuentas y nube (Supabase)</p>
                <p className="mt-1 text-sm text-muted">{status.supabase ? "Configurado: puedes crear una cuenta y sincronizar entre dispositivos." : "No configurado: tus datos se guardan solo en este navegador."}</p>
              </div>
            </div>
            {(!status.ai || !status.supabase) && (
              <details className="mt-4 rounded-xl bg-surface-2/60 p-4 text-sm">
                <summary className="cursor-pointer font-semibold">¿Cómo activarlas?</summary>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">
                  {!status.ai && <li>Crea una clave de API en <strong>console.anthropic.com</strong> y añádela al archivo <code className="rounded bg-surface px-1">.env.local</code> del servidor como <code className="rounded bg-surface px-1">ANTHROPIC_API_KEY=…</code>. La clave nunca se envía al navegador.</li>}
                  {!status.supabase && <li>Crea un proyecto en <strong>supabase.com</strong>, ejecuta <code className="rounded bg-surface px-1">supabase/schema.sql</code> en el editor SQL y añade <code className="rounded bg-surface px-1">NEXT_PUBLIC_SUPABASE_URL</code> y <code className="rounded bg-surface px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.</li>}
                  <li>Reinicia el servidor (<code className="rounded bg-surface px-1">npm run dev</code>). Más detalles en el <code className="rounded bg-surface px-1">README.md</code>.</li>
                </ol>
              </details>
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardTitle icon={<Palette className="h-5 w-5" />}>Apariencia</CardTitle>
            <Segmented className="w-full" value={theme} onChange={setTheme} options={[{ value: "light", label: <><Sun className="h-4 w-4" /> Claro</> }, { value: "dark", label: <><Moon className="h-4 w-4" /> Oscuro</> }, { value: "system", label: <><Monitor className="h-4 w-4" /> Auto</> }]} />
          </Card>

          <Card id="cuenta">
            <CardTitle icon={<Cloud className="h-5 w-5" />}>Cuenta</CardTitle>
            {!status.supabase ? (
              <p className="text-sm text-muted">Las cuentas en la nube no están activadas en este servidor. Tu progreso se guarda automáticamente en este navegador; usa «Exportar» para hacer copias de seguridad.</p>
            ) : cloud.userId ? (
              <div className="flex flex-col gap-3">
                <div className="rounded-xl bg-surface-2/60 p-3">
                  <p className="text-xs text-muted">Sesión iniciada como</p>
                  <p className="truncate font-semibold">{cloud.email}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs">
                    <span className={cn("h-2 w-2 rounded-full", cloud.status === "synced" ? "bg-success" : cloud.status === "error" ? "bg-danger" : "bg-warning")} />
                    {cloud.status === "synced" ? `Sincronizado${cloud.lastSync ? ` · ${new Date(cloud.lastSync).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}` : ""}` : cloud.status === "syncing" ? "Sincronizando…" : cloud.status === "error" ? "Error de sincronización" : "—"}
                  </p>
                  {cloud.error && <p className="mt-1 text-xs text-danger">{cloud.error}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={syncNow} loading={syncing}><RefreshCw className="h-3.5 w-3.5" /> Sincronizar</Button>
                  <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-3.5 w-3.5" /> Cerrar sesión</Button>
                </div>
                <button onClick={() => { setDeleteText(""); setDeleteOpen(true); }} className="self-start text-xs font-medium text-danger hover:underline">Eliminar mi cuenta</button>
              </div>
            ) : (
              <form className="flex flex-col gap-3" noValidate onSubmit={(e) => { e.preventDefault(); doAuth(); }}>
                <p className="text-sm text-muted">Crea una cuenta para guardar tu progreso en la nube y usarlo en cualquier dispositivo.</p>
                <Segmented className="w-full" value={authMode} onChange={setAuthMode} options={[{ value: "login", label: "Entrar" }, { value: "signup", label: "Crear cuenta" }]} />
                <input className="input" type="email" autoComplete="email" placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Correo electrónico" />
                <input className="input" type="password" autoComplete={authMode === "signup" ? "new-password" : "current-password"} placeholder="Contraseña (mín. 8)" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Contraseña" />
                {authError && <ErrorBox message={authError} />}
                <Button type="submit" loading={authLoading}><LogIn className="h-4 w-4" /> {authMode === "signup" ? "Crear cuenta" : "Iniciar sesión"}</Button>
              </form>
            )}
          </Card>

          <Card>
            <CardTitle icon={<Database className="h-5 w-5" />}>Tus datos</CardTitle>
            <div className="flex flex-col gap-2">
              <p className="text-xs text-muted">Perfil creado {relativeDay(dateKey(profile!.createdAt)).toLowerCase()} · {state.activities.length} actividades registradas.</p>
              <Button variant="outline" onClick={() => downloadJSON(`studyverse-${todayKey()}.json`, pickData(useStore.getState()))}><Download className="h-4 w-4" /> Exportar copia de seguridad</Button>
              <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
              <Button variant="outline" onClick={() => importRef.current?.click()}><Upload className="h-4 w-4" /> Importar copia</Button>
              <div className="my-2 border-t border-border" />
              {demo ? (
                <Button variant="outline" onClick={() => { clearDemo(); toast.success("Datos de demostración eliminados"); }}><FlaskConical className="h-4 w-4" /> Quitar datos de demostración</Button>
              ) : (
                <Button variant="outline" onClick={() => { loadDemo(); toast.info("Datos de demostración cargados", "Están marcados como DEMO y puedes quitarlos cuando quieras."); }}><FlaskConical className="h-4 w-4" /> Cargar datos de demostración</Button>
              )}
              {demo && <Badge tone="warning" className="self-start">Hay datos DEMO cargados</Badge>}
              <Button variant="danger" onClick={() => setResetOpen(true)}><Trash2 className="h-4 w-4" /> Borrar todos mis datos</Button>
              <p className="mt-2 flex flex-wrap gap-x-3 text-xs text-muted"><a className="hover:text-fg hover:underline" href={withBase("/privacidad")}>Privacidad</a><a className="hover:text-fg hover:underline" href={withBase("/terminos")}>Términos</a><a className="hover:text-fg hover:underline" href={withBase("/eliminar-cuenta")}>Eliminar cuenta</a></p>
            </div>
          </Card>
        </div>
      </div>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Eliminar mi cuenta" footer={<><Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancelar</Button><Button variant="danger" loading={deleting} disabled={deleteText !== "ELIMINAR"} onClick={deleteAccount}>Eliminar definitivamente</Button></>}>
        <p className="text-sm">Se eliminarán <strong>de forma definitiva</strong> tu cuenta ({cloud.email}), tu perfil y todo tu progreso guardado en la nube y en este dispositivo. No se puede deshacer.</p>
        <p className="mt-2 text-sm text-muted">Consejo: si quieres conservar una copia, usa antes «Exportar copia de seguridad».</p>
        <p className="mt-3 text-sm">Escribe <strong>ELIMINAR</strong> para confirmar:</p>
        <input className="input mt-2" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} aria-label="Confirmación de eliminación" />
      </Modal>
      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Borrar todos los datos" footer={<><Button variant="ghost" onClick={() => setResetOpen(false)}>Cancelar</Button><Button variant="danger" disabled={resetText !== "BORRAR"} onClick={async () => { await getSupabase()?.auth.signOut(); resetAll(); setResetOpen(false); toast.success("Datos borrados"); router.replace("/welcome"); }}>Borrar definitivamente</Button></>}>
        <p className="text-sm">Se eliminará tu perfil, exámenes, flashcards, calendario, conversaciones y progreso de <strong>este dispositivo</strong>. Si tienes cuenta, se cerrará la sesión (los datos en la nube no se tocan). Esta acción no se puede deshacer.</p>
        <p className="mt-3 text-sm">Escribe <strong>BORRAR</strong> para confirmar:</p>
        <input className="input mt-2" value={resetText} onChange={(e) => setResetText(e.target.value)} aria-label="Confirmación" />
      </Modal>
    </div>
  );
}
