/**
 * Dos modos de compilación:
 *  - Normal (Vercel u otro servidor Node): app completa con IA en el servidor.
 *  - STATIC_EXPORT=1: web estática para GitHub Pages (sin servidor → sin IA, modo demostración).
 *    BASE_PATH indica la subcarpeta, p. ej. "/david".
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "",
  },
  // pdfjs-dist intenta cargar "canvas" en Node; no lo necesitamos (solo extraemos texto en el navegador).
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
  ...(isStatic
    ? { output: "export", basePath, trailingSlash: true, images: { unoptimized: true } }
    : {
        // Webs de muestra para negocios (archivos estáticos en public/<nombre>)
        async redirects() {
          const webs = ["romate", "ams", "rocka", "parte", "olga", "penalba", "autobez", "emilio", "tapitas", "trasmerana"];
          return webs.map((w) => ({ source: `/${w}`, destination: `/${w}/index.html`, permanent: false }));
        },
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
              ],
            },
          ];
        },
      }),
};
export default nextConfig;
