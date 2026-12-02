"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Bell, CheckCircle2, Info, Trophy, X } from "lucide-react";
import { create } from "zustand";
import { uid } from "@/lib/utils";

type ToastKind = "success" | "error" | "info" | "achievement" | "reminder";

interface Toast {
  id: string;
  kind: ToastKind;
  title: string;
  message?: string;
}

interface ToastState {
  toasts: Toast[];
  push: (t: Omit<Toast, "id">, ms?: number) => void;
  dismiss: (id: string) => void;
}

export const useToasts = create<ToastState>((set, get) => ({
  toasts: [],
  push: (t, ms = 4500) => {
    const id = uid("t");
    set({ toasts: [...get().toasts, { ...t, id }].slice(-4) });
    setTimeout(() => get().dismiss(id), ms);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

/** Atajo: toast.success("Guardado") */
export const toast = {
  success: (title: string, message?: string) => useToasts.getState().push({ kind: "success", title, message }),
  error: (title: string, message?: string) => useToasts.getState().push({ kind: "error", title, message }, 7000),
  info: (title: string, message?: string) => useToasts.getState().push({ kind: "info", title, message }),
  achievement: (title: string, message?: string) => useToasts.getState().push({ kind: "achievement", title, message }, 6000),
  reminder: (title: string, message?: string) => useToasts.getState().push({ kind: "reminder", title, message }, 10000),
};

const ICONS = {
  success: <CheckCircle2 className="h-5 w-5 text-success" />,
  error: <AlertTriangle className="h-5 w-5 text-danger" />,
  info: <Info className="h-5 w-5 text-primary" />,
  achievement: <Trophy className="h-5 w-5 text-warning" />,
  reminder: <Bell className="h-5 w-5 text-accent" />,
};

export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="card pointer-events-auto flex w-full max-w-sm items-start gap-3 p-3.5 pr-2"
          >
            <span className="mt-0.5 shrink-0">{ICONS[t.kind]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.message && <p className="mt-0.5 text-xs text-muted">{t.message}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="rounded-lg p-1 text-muted hover:bg-surface-2" aria-label="Cerrar aviso">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
