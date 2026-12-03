import { withBase } from "@/lib/utils";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/toast";
import { RegisterSW } from "@/components/pwa/RegisterSW";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "STUDYVERSE — Tu plataforma inteligente de aprendizaje", template: "%s · STUDYVERSE" },
  description: "Profesor IA, exámenes, flashcards con repetición espaciada, resúmenes, planificador y gamificación para estudiar mejor.",
  applicationName: "STUDYVERSE",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  icons: { icon: withBase("/icon.svg"), apple: withBase("/apple-touch-icon.png") },
  appleWebApp: { capable: true, title: "STUDYVERSE", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", siteName: "STUDYVERSE", images: [withBase("/og.png")], locale: "es_ES" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#07080d" },
  ],
};

// Aplica el tema antes de pintar para evitar el parpadeo claro/oscuro.
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem('studyverse-v1')||'{}');var t=(s.state&&s.state.theme)||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${inter.variable} ${display.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        {children}
        <Toaster />
        <RegisterSW />
        <Analytics />
      </body>
    </html>
  );
}
