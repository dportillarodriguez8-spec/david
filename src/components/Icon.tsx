"use client";

import {
  Atom, BookOpen, Brain, BrainCircuit, CalendarCheck, ClipboardCheck, Compass, Cpu, Crown, Files, FileText, Flame, Footprints,
  Globe2, Landmark, Layers, Lightbulb, PiggyBank, Shapes, Sigma, Sparkles, Star, Timer, TrendingUp, Trophy, type LucideIcon,
} from "lucide-react";

/** Iconos referenciados por nombre desde los datos (logros, categorías). */
const MAP: Record<string, LucideIcon> = {
  Atom, BookOpen, Brain, BrainCircuit, CalendarCheck, ClipboardCheck, Compass, Cpu, Crown, Files, FileText, Flame, Footprints,
  Globe2, Landmark, Layers, Lightbulb, PiggyBank, Shapes, Sigma, Sparkles, Star, Timer, TrendingUp, Trophy,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = MAP[name] ?? Star;
  return <C className={className} />;
}
