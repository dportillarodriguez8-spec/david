# STUDYVERSE — Tu plataforma inteligente de aprendizaje

Aplicación educativa completa: profesor con IA, generador de exámenes, flashcards con repetición espaciada, resumidor de apuntes, lecciones diarias, planificador con temporizador de concentración, gamificación y estadísticas.

**Tecnología:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Recharts · Zustand · Supabase (opcional) · API de Claude (opcional).

---

## Puesta en marcha

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. **Funciona sin configurar nada**: en modo demostración los datos se guardan en el navegador y las funciones de IA usan alternativas locales (ver más abajo).

Para producción:

```bash
npm run build
npm start
```

## Apps de Android e iOS

El proyecto incluye las apps nativas (Capacitor) en `android/` e `ios/`, compiladas automáticamente por GitHub Actions (también iOS, sin necesidad de Mac). **Guía completa para publicar en Google Play y App Store, con los textos de la ficha y las respuestas de privacidad: [`docs/PUBLICAR.md`](docs/PUBLICAR.md).** Las capturas y el gráfico para las tiendas están en `store-assets/`.

## Configuración (`.env.local`)

Copia `.env.example` a `.env.local` y rellena lo que quieras activar. Reinicia el servidor después.

| Variable | Para qué | ¿Pública? |
|---|---|---|
| `ANTHROPIC_API_KEY` | Activa la IA con Claude (de pago por uso) | **No**: solo se lee en el servidor |
| `GROQ_API_KEY` / `GEMINI_API_KEY` | Alternativa con plan gratuito (Groq o Google Gemini) | **No** |
| `OPENAI_COMPAT_API_KEY` + `OPENAI_COMPAT_BASE_URL` | Cualquier otra API compatible con OpenAI | **No** |
| `AI_MODEL` | Modelo (por defecto según el proveedor) | No |
| `AI_EFFORT` | `low` / `medium` / `high` (por defecto `medium`) | No |
| `AI_RATE_LIMIT` | Peticiones de IA por IP cada 5 min (por defecto 40) | No |
| `REQUIRE_AUTH_FOR_AI` | `true` para que solo usuarios con sesión usen la IA | No |
| `NEXT_PUBLIC_SUPABASE_URL` | Proyecto de Supabase (cuentas y nube) | Sí (diseñada para el navegador) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase | Sí (protegida por RLS) |
| `NEXT_PUBLIC_SITE_URL` | URL pública de la app | Sí |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Correo de contacto de la política de privacidad | Sí |

### Conectar la IA

1. Crea una clave en <https://console.anthropic.com>.
2. Añade `ANTHROPIC_API_KEY=...` a `.env.local` (o a las variables de entorno de tu hosting).
3. Reinicia. En la barra superior verás «IA activa».

La clave **nunca** llega al navegador: el frontend llama a `/api/ai/chat` y `/api/ai/generate`, que validan la entrada (Zod), aplican un límite de peticiones y llaman a la API desde el servidor. Las respuestas estructuradas (exámenes, resúmenes…) se validan con un esquema antes de usarlas.

### Conectar Supabase (cuentas y sincronización)

1. Crea un proyecto en <https://supabase.com>.
2. En **SQL Editor**, ejecuta `supabase/schema.sql` (crea la tabla `user_data` con políticas RLS: cada usuario solo accede a sus datos).
3. En **Authentication → Providers**, deja activado *Email*.
4. Copia la URL y la *anon key* (Project Settings → API) en `.env.local`.

Con Supabase activo aparecen «Crear cuenta» e «Iniciar sesión». El progreso se sincroniza automáticamente entre dispositivos (última escritura gana). Sin Supabase, todo se guarda en el navegador y puedes exportar/importar copias en **Perfil → Tus datos**.

## Modo demostración (sin IA)

Nada es decorativo; sin IA cada función tiene una alternativa real:

| Función | Sin IA | Con IA |
|---|---|---|
| Profesor | Resuelve ecuaciones de 1.er/2.º grado y operaciones paso a paso; explica 8 temas escritos a mano; corrige tu respuesta a la pregunta de comprobación | Cualquier pregunta, adaptada a tu nivel, con seguimiento y análisis de PDFs e imágenes |
| Exámenes | Banco de preguntas revisadas (7 asignaturas) + generadores infinitos de matemáticas; corrección de abiertas por palabras clave | Cualquier asignatura/tema, basado en tus apuntes, refuerza tus errores; corrección de abiertas con IA |
| Resumidor | Resumen extractivo en el navegador (texto y PDFs con texto): apartados, definiciones, fechas, fórmulas, esquema y preguntas | Comprensión real del contenido, incluidas fotos de apuntes y PDFs escaneados |
| Flashcards desde apuntes | Extrae definiciones, fechas y fórmulas | Tarjetas de cualquier contenido |
| Aprende | 18 lecciones escritas (9 categorías) | + lecciones nuevas ilimitadas |

**Datos de demostración:** desde la bienvenida o **Perfil → Tus datos** puedes cargar datos de ejemplo. Van marcados como `DEMO`, aparece un aviso y se eliminan con un clic (incluida su XP).

## Gamificación

La XP sale exclusivamente del registro de aprendizaje: aciertos en exámenes, tarjetas recordadas, lecciones superadas (solo la primera vez), bloques de concentración completos y misiones diarias. Estar conectado no da XP. Niveles, rachas, 18 insignias (bronce/plata/oro), 3 misiones diarias y objetivos semanales.

## Estructura

```
src/
  app/
    (app)/            Páginas con menú: inicio, tutor, exams, flashcards,
                      summarizer, learn, planner, achievements, stats, profile
    welcome/          Bienvenida, registro y configuración inicial
    api/ai/chat       Profesor IA (streaming)
    api/ai/generate   Exámenes, corrección, flashcards, resúmenes, lecciones
    api/status        Qué integraciones están activas
  components/         UI reutilizable, layout (shell) y servicios en segundo plano
  lib/
    ai/               Cliente del servidor, prompts, esquemas, protección
    local/            Alternativas sin IA (resumidor, profesor demo)
    demo/             Banco de preguntas y datos de demostración
    content/          Lecciones de «Aprende»
    supabase/         Cliente y sincronización
    store.ts          Estado persistente (localStorage)
    gamification.ts   XP, niveles, rachas, misiones, logros
    analytics.ts      Estadísticas y recomendaciones
    srs.ts            Repetición espaciada (SM-2)
supabase/schema.sql   Tabla y políticas RLS
```

## Notas

- Los recordatorios del planificador avisan dentro de la app y con notificaciones del navegador mientras STUDYVERSE esté abierto en alguna pestaña. Para avisos con la app cerrada haría falta Web Push con un service worker y un servidor de envío.
- El límite de peticiones de IA es en memoria (vale para un servidor). Con varias instancias, usa un almacén compartido como Upstash Redis.
