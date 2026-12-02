import { BarChart3, BookOpenCheck, Bot, CalendarDays, ClipboardList, FileText, Home, Layers, Lightbulb, Trophy, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  mobile?: boolean; // aparece en la barra inferior del móvil
}

export const NAV: NavItem[] = [
  { href: "/", label: "Inicio", icon: Home, mobile: true },
  { href: "/tutor", label: "Profesor IA", icon: Bot, mobile: true },
  { href: "/exams", label: "Exámenes", icon: ClipboardList, mobile: true },
  { href: "/flashcards", label: "Flashcards", icon: Layers, mobile: true },
  { href: "/summarizer", label: "Resumidor", icon: FileText },
  { href: "/learn", label: "Aprende", icon: Lightbulb },
  { href: "/planner", label: "Planificador", icon: CalendarDays },
  { href: "/achievements", label: "Logros", icon: Trophy },
  { href: "/stats", label: "Estadísticas", icon: BarChart3 },
  { href: "/profile", label: "Perfil", icon: UserRound },
];

export const BrandIcon = BookOpenCheck;
