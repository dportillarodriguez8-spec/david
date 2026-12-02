# Publicar STUDYVERSE en Google Play y App Store

Todo el código está preparado. Esta guía cubre solo lo que **tienes que hacer tú** (crear cuentas, pagar, pulsar botones), en orden. Tiempo estimado: una tarde para Android, otra para iOS (más los días de revisión).

> **Cómo funciona:** la app móvil es un envoltorio nativo (Capacitor) que carga la web desplegada. Así la IA y las claves siguen protegidas en el servidor y cualquier mejora que publiques en la web llega al instante a la app, sin volver a pasar por revisión. Las partes nativas son: notificaciones del sistema para los recordatorios y el temporizador (llegan con la app cerrada), pantalla de inicio, botón atrás y página sin conexión.

---

## 0. Antes de empezar

| Qué | Coste | Dónde |
|---|---|---|
| Cuenta de GitHub (ya la tienes) | Gratis | github.com |
| Vercel (hosting de la web) | Gratis para empezar | vercel.com |
| Clave de API de IA | Pago por uso | console.anthropic.com |
| Google Play Console | 25 $ una vez | play.google.com/console |
| Apple Developer Program | 99 $/año | developer.apple.com/programs |
| Supabase (cuentas, opcional pero recomendado) | Gratis para empezar | supabase.com |

**No necesitas un Mac**: GitHub compila y sube la app de iOS por ti.

---

## 1. Publicar la web (obligatorio, 15 min)

1. Fusiona la rama del proyecto en `main` en GitHub (o despliega directamente la rama).
2. Entra en **vercel.com → Add New → Project**, elige el repositorio `david` y pulsa *Deploy*.
3. En **Settings → Environment Variables** añade:
   - `ANTHROPIC_API_KEY` — tu clave de IA.
   - `NEXT_PUBLIC_CONTACT_EMAIL` — correo de contacto (aparece en la política de privacidad; obligatorio para las tiendas).
   - `NEXT_PUBLIC_SITE_URL` — la URL final, p. ej. `https://studyverse.vercel.app`.
   - `REQUIRE_AUTH_FOR_AI=true` — recomendado en producción, para que solo usuarios con cuenta gasten IA.
   - Las dos variables de Supabase (paso 2).
4. Vuelve a desplegar (*Deployments → Redeploy*) y abre la URL: la app debe funcionar.

Opcional: en **Settings → Domains** puedes poner tu propio dominio.

## 1b. IA gratis (opcional)

En lugar de `ANTHROPIC_API_KEY` (de pago) puedes usar un proveedor con plan gratuito. Pon en Vercel **una** de estas variables y redespliega:

- **Groq:** crea la clave en console.groq.com → *API Keys* → variable `GROQ_API_KEY`.
- **Google Gemini:** crea la clave en aistudio.google.com → *Get API key* → variable `GEMINI_API_KEY`.

Límites: los planes gratuitos tienen un máximo de peticiones al día; al superarlo, la app avisa de que hay que esperar. Revisa en sus condiciones si usan los datos enviados para entrenar sus modelos (importante con usuarios menores). Si el modelo por defecto deja de existir, pon en `AI_MODEL` uno de la lista de modelos del proveedor. Con estos proveedores los PDF se convierten a texto en el navegador antes de enviarlos.

## 2. Activar cuentas con Supabase (recomendado, 10 min)

Las tiendas exigen poder **eliminar la cuenta desde la app**; ya está programado, solo hay que activar Supabase:

1. Crea un proyecto en supabase.com.
2. **SQL Editor → New query**: pega el contenido de `supabase/schema.sql` y pulsa *Run*.
3. **Project Settings → API**: copia *Project URL* y *anon public key* a Vercel como `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Redespliega.
4. **Authentication → URL Configuration**: pon tu URL de Vercel en *Site URL*.

## 3. Conectar la app móvil con tu web (2 min)

En GitHub: **repositorio → Settings → Secrets and variables → Actions → pestaña Variables → New repository variable**:

- `CAP_SERVER_URL` = tu URL de Vercel. Ya está configurada en `capacitor.config.ts` como `https://studyverse-one-henna.vercel.app`; la variable solo hace falta si cambias de dirección.
- `APP_VERSION` = `1.0.0` (súbela en cada versión nueva: `1.0.1`, `1.1.0`…)

### Cambiar el identificador (opcional, antes de la primera subida)

La app usa el identificador `io.studyverse.app`. Es **permanente** una vez subida. Si Google o Apple dicen que ya existe, o quieres otro (p. ej. `com.tunombre.studyverse`), pídeme que lo cambie antes de subir nada: hay que tocarlo en `capacitor.config.ts`, `android/app/build.gradle` y el proyecto de iOS.

---

## 4. Google Play

### 4.1 Probar la app en tu móvil Android (sin firmar)

1. GitHub → **Actions → Android → Run workflow**.
2. Cuando termine (≈5 min), abre la ejecución y descarga el artefacto `studyverse-android-…`.
3. Pasa el `.apk` al móvil y ábrelo (Android pedirá permitir «instalar apps desconocidas»).

### 4.2 Crear la clave de firma (una sola vez, ¡guárdala bien!)

Con la clave de firma Google identifica tus actualizaciones. **Si la pierdes, no podrás actualizar la app.** Guárdala junto con sus contraseñas en un gestor de contraseñas.

En cualquier ordenador con Java instalado:

```bash
keytool -genkeypair -v -keystore studyverse-release.jks -alias studyverse \
  -keyalg RSA -keysize 2048 -validity 10000
```

Te pedirá una contraseña y tus datos. Después conviértela a texto:

```bash
# macOS / Linux
base64 -i studyverse-release.jks | tr -d '\n' > keystore.txt
# Windows (PowerShell)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("studyverse-release.jks")) > keystore.txt
```

En GitHub → **Settings → Secrets and variables → Actions → Secrets → New repository secret**, crea:

| Secreto | Valor |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | contenido de `keystore.txt` |
| `ANDROID_KEYSTORE_PASSWORD` | la contraseña del almacén |
| `ANDROID_KEY_ALIAS` | `studyverse` |
| `ANDROID_KEY_PASSWORD` | la contraseña de la clave (normalmente la misma) |

Vuelve a ejecutar **Actions → Android**: ahora el artefacto incluye `app-release.aab`.

### 4.3 Crear la app en Play Console

1. **play.google.com/console** → paga los 25 $ y verifica tu identidad (puede tardar unos días).
2. **Crear aplicación**: nombre `STUDYVERSE`, idioma español, tipo *Aplicación*, *Gratuita*.
3. **Panel → Configurar la aplicación**, rellena cada apartado (respuestas listas en la sección 6):
   - Política de privacidad → `https://TU-URL/privacidad`
   - Acceso a la aplicación, Anuncios (no), Clasificación de contenido, **Público objetivo**, Seguridad de los datos, Eliminación de cuentas → `https://TU-URL/eliminar-cuenta`.
4. **Ficha de Play Store**: textos de la sección 6 e imágenes de `store-assets/` (icono 512, gráfico de funciones 1024×500, capturas de teléfono).
5. **Pruebas → Prueba cerrada → Crear versión**: sube `app-release.aab`. Acepta *Firma de aplicaciones de Google Play*.

> ⚠️ **Cuentas personales nuevas:** Google exige una prueba cerrada con **al menos 12 testers durante 14 días seguidos** antes de poder publicar en producción. Invita a amigos, familia o compañeros (necesitan una cuenta de Google y aceptar la invitación). Las cuentas de organización no tienen este requisito.

6. Pasados los 14 días: **Producción → Crear versión** con el mismo `.aab` (o uno nuevo) → *Enviar a revisión*. Suele tardar de 1 a 7 días.

---

## 5. App Store (iOS) — en pausa

> **Decisión actual: no se publica en App Store** porque exige pagar 99 $/año. En iPhone, STUDYVERSE se instala gratis como app web: abre la web en **Safari → botón Compartir → «Añadir a pantalla de inicio»**. Se abre a pantalla completa, con su icono, como una app. Todo lo de abajo queda preparado por si algún día decides publicarla.


### 5.1 Cuenta y app

1. Únete al **Apple Developer Program** (99 $/año). Como particular basta tu Apple ID con verificación en dos pasos.
2. En **appstoreconnect.apple.com → Apps → +  Nueva app**: plataforma iOS, nombre `STUDYVERSE`, idioma español, **ID de paquete** `io.studyverse.app` (si no aparece, créalo antes en developer.apple.com → *Identifiers* con ese mismo valor), SKU `studyverse`.

### 5.2 Dejar que GitHub firme y suba la app (sin Mac)

1. App Store Connect → **Usuarios y acceso → Integraciones → Claves de la API de App Store Connect** → *Generar clave* con acceso **Administrador**. Descarga el `.p8` (solo se puede una vez) y apunta el *Key ID* y el *Issuer ID*.
2. Tu **Team ID**: developer.apple.com → *Membership details*.
3. Convierte el `.p8` a texto (igual que la clave de Android: `base64 -i AuthKey_XXXX.p8 | tr -d '\n'`).
4. Crea estos secretos en GitHub:

| Secreto | Valor |
|---|---|
| `ASC_API_KEY_P8_BASE64` | el `.p8` en base64 |
| `ASC_KEY_ID` | Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `APPLE_TEAM_ID` | Team ID |

5. GitHub → **Actions → iOS → Run workflow**. Compila en un Mac de GitHub, firma y sube la versión a App Store Connect (≈15 min). Aparecerá en **TestFlight** tras unos minutos de procesamiento.

### 5.3 Ficha y envío

1. Prueba la app con **TestFlight** en tu iPhone.
2. En la ficha: textos de la sección 6, capturas de `store-assets/ios/`, URL de privacidad, **Privacidad de la app** (respuestas en la sección 6), clasificación por edades.
3. **Información de revisión**: si `REQUIRE_AUTH_FOR_AI=true`, crea una cuenta de prueba e indica correo y contraseña para el revisor.
4. Elige la versión subida por GitHub → **Enviar a revisión** (normalmente 1-3 días).

> Apple rechaza a veces apps que «solo muestran una web» (norma 4.2). STUDYVERSE añade funciones nativas (notificaciones con la app cerrada para recordatorios y temporizador, funcionamiento sin conexión de lo ya visitado, pantalla de inicio). Si aun así lo rechazan, responde a la revisión explicando esas funciones; y dímelo, podemos añadir más (widgets, compartir apuntes desde otras apps, cámara para fotografiar apuntes).

---

## 6. Textos y respuestas para los formularios

### Ficha

- **Nombre:** STUDYVERSE: estudia con IA
- **Subtítulo (Apple, 30 caracteres):** Tu profesor particular con IA
- **Descripción breve (Google, 80):** Profesor IA, exámenes, flashcards y resúmenes para estudiar mejor cada día.
- **Palabras clave (Apple, 100):** estudiar,examen,flashcards,profesor,IA,resumen,deberes,repaso,selectividad,ESO,bachillerato
- **Categoría:** Educación
- **Descripción completa:**

```
STUDYVERSE es tu profesor particular, disponible en cualquier momento.

🤖 PROFESOR IA
Pregunta cualquier duda de cualquier asignatura. Te lo explica paso a paso, a tu nivel, con ejemplos, y comprueba que lo has entendido. Sube una foto o un PDF de tus apuntes y te ayuda con ellos.

📝 EXÁMENES DE PRÁCTICA
Elige asignatura, tema y dificultad. Preguntas tipo test, verdadero/falso y abiertas, con corrección explicada y detección de tus errores frecuentes.

🧠 FLASHCARDS INTELIGENTES
Crea tarjetas a mano o genéralas desde tus apuntes. La repetición espaciada te las muestra justo antes de que las olvides.

📄 RESUMIDOR
Convierte apuntes, PDFs y fotos en resúmenes por apartados, conceptos clave, fechas, fórmulas, esquemas y preguntas de repaso.

💡 APRENDE ALGO NUEVO CADA DÍA
Microlecciones de ciencia, historia, tecnología, psicología, economía, IA y más, con una prueba final.

📅 PLANIFICADOR
Calendario de exámenes y tareas, recordatorios y temporizador de concentración con descansos.

🏆 ESTUDIAR ENGANCHA
XP, niveles, rachas, misiones diarias e insignias que premian aprender de verdad, no solo estar conectado.

📊 ESTADÍSTICAS
Descubre tus asignaturas fuertes y las que necesitan más trabajo, y recibe recomendaciones personalizadas.

Sin anuncios. Tus datos son tuyos: puedes exportarlos o eliminarlos cuando quieras.
```

### Público objetivo y contenido (Google) / Edad (Apple)

- **Público objetivo (Google):** 13-15, 16-17 y 18+ (estudiantes de ESO, Bachillerato, FP y universidad). Si también marcas menores de 13, la app entra en el programa **Familias** de Google, con requisitos adicionales; recomendado empezar sin esas franjas.
- **¿Contiene anuncios?** No.
- **Clasificación (cuestionario IARC/Apple):** sin violencia, sexo, lenguaje ofensivo, apuestas ni compras. Interacción con IA: el contenido lo genera una IA con filtros de seguridad; los usuarios no se comunican entre sí.
- **Apple → Edad:** responde el cuestionario con los mismos criterios; Apple calcula la clasificación (indica que hay un chat con IA de contenido general y sin interacción entre usuarios).

### Seguridad de los datos (Google) / Privacidad de la app (Apple)

| Dato | ¿Se recoge? | Uso | ¿Se comparte? | Notas |
|---|---|---|---|---|
| Correo electrónico | Sí, solo si creas cuenta | Gestión de la cuenta | No | Obligatorio para la cuenta, opcional para usar la app |
| Nombre (apodo) | Sí | Funcionalidad de la app | No | |
| Contenido del usuario (preguntas, apuntes, fotos de apuntes) | Sí | Funcionalidad (IA) | Se envía a un proveedor de servicios (Anthropic) solo para generar la respuesta | En Google, el envío a un proveedor que actúa por tu cuenta no cuenta como «compartir» |
| Actividad en la app (resultados, progreso) | Sí | Funcionalidad | No | |
| Ubicación, contactos, identificadores publicitarios, datos financieros | No | — | — | |

- Datos cifrados en tránsito: **Sí** (HTTPS).
- El usuario puede solicitar la eliminación: **Sí** → `https://TU-URL/eliminar-cuenta`.
- Apple: ningún dato se usa para **rastreo**; los datos vinculados al usuario son correo, contenido y actividad (solo con cuenta).

---

## 7. Publicar actualizaciones

- **Cambios en la web** (lo más habitual): se publican solos al hacer push a la rama que despliega Vercel. La app los recibe al instante, sin pasar por las tiendas.
- **Cambios nativos** (iconos, permisos, plugins): sube `APP_VERSION` en las variables de GitHub, ejecuta **Actions → Android** e **iOS**, y envía las nuevas versiones desde cada consola.
