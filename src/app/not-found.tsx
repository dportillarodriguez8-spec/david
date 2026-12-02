import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-display text-7xl font-bold gradient-text">404</p>
      <h1 className="font-display text-2xl font-semibold">Esta página no existe</h1>
      <p className="max-w-sm text-muted">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
      <Link href="/" className="gradient-brand rounded-xl px-5 py-2.5 text-sm font-medium text-white shadow-glow">
        Volver al inicio
      </Link>
    </div>
  );
}
