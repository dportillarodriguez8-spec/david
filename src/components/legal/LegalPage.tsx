import { withBase } from "@/lib/utils";
import Link from "next/link";
import type { ReactNode } from "react";

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export const LEGAL_UPDATED = "2 de diciembre de 2026";

export function Contact() {
  return CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <strong>[configura NEXT_PUBLIC_CONTACT_EMAIL]</strong>;
}

/** Plantilla de las páginas legales (accesibles sin cuenta, como exigen las tiendas). */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-20 pt-[calc(env(safe-area-inset-top)+2rem)]">
      <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase("/icon.svg")} alt="" className="h-9 w-9 rounded-xl" />
        <span className="font-display text-lg font-bold">STUDY<span className="gradient-text">VERSE</span></span>
      </Link>
      <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted">Última actualización: {LEGAL_UPDATED}</p>
      <div className="legal mt-8 flex flex-col gap-4 text-[15px] leading-relaxed">{children}</div>
      <nav className="mt-12 flex flex-wrap gap-4 border-t border-border pt-6 text-sm text-muted">
        <Link href={withBase("/privacidad")} className="hover:text-fg">Privacidad</Link>
        <Link href={withBase("/terminos")} className="hover:text-fg">Términos</Link>
        <Link href={withBase("/eliminar-cuenta")} className="hover:text-fg">Eliminar cuenta</Link>
        <Link href="/" className="hover:text-fg">Volver a la app</Link>
      </nav>
    </div>
  );
}
