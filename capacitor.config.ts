import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Configuración de la app nativa (Android e iOS).
 *
 * La app nativa carga la web desplegada (Vercel u otro hosting), porque
 * STUDYVERSE necesita su servidor para la IA y para proteger las claves.
 * Antes de `npx cap sync`, define la URL pública:
 *
 *   CAP_SERVER_URL=https://tu-dominio.com npx cap sync
 *
 * Si no hay conexión, se muestra mobile-shell/offline.html.
 */
const serverUrl = process.env.CAP_SERVER_URL || "https://studyverse-one-henna.vercel.app";

const config: CapacitorConfig = {
  // ⚠️ Identificador único y PERMANENTE en las tiendas. Cámbialo antes de la primera subida
  // si quieres otro (ver docs/PUBLICAR.md → "Cambiar el identificador").
  appId: "io.studyverse.app",
  appName: "STUDYVERSE",
  webDir: "mobile-shell",
  server: {
    url: serverUrl,
    cleartext: false,
    androidScheme: "https",
    allowNavigation: [new URL(serverUrl).hostname],
    errorPath: "offline.html",
  },
  android: {
    allowMixedContent: false,
  },
  ios: {
    contentInset: "never",
    limitsNavigationsToAppBoundDomains: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#07080d",
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
    },
    LocalNotifications: {
      smallIcon: "ic_stat_icon",
      iconColor: "#2563FF",
    },
  },
};

export default config;
