# OpenJarvis — instalación y configuración

[OpenJarvis](https://github.com/open-jarvis/OpenJarvis) es un asistente de IA
personal. Esta configuración usa la **API de NVIDIA** (motor `nim`): no hace
falta GPU ni descargar modelos.

## 1. Instalar en Windows

Requisitos: Windows 10/11, **Python 3.11–3.13** (no 3.14) y `git`. En PowerShell:

```powershell
irm https://open-jarvis.github.io/OpenJarvis/install.ps1 | iex
```

Instala `uv`, clona OpenJarvis en `%LOCALAPPDATA%\OpenJarvis\src` y sus
dependencias. (Alternativa: el `.exe` de escritorio de la
[última release](https://github.com/open-jarvis/OpenJarvis/releases/latest).)

## 2. API key de NVIDIA

1. Entra en <https://build.nvidia.com>, inicia sesión y pulsa **Get API Key**
   (empieza por `nvapi-`).
2. Guárdala como variable de entorno (una sola vez) y **abre una PowerShell nueva**:

```powershell
setx NIM_API_KEY "nvapi-PEGA_AQUI_TU_KEY"
```

No la pongas en `config.toml` ni la subas a GitHub.

## 3. Configurar

```powershell
mkdir "$env:USERPROFILE\.openjarvis" -Force
copy openjarvis\config.toml "$env:USERPROFILE\.openjarvis\config.toml"
cd "$env:LOCALAPPDATA\OpenJarvis\src"
uv run jarvis doctor
```

## 4. Usar

```powershell
uv run jarvis                       # chat en la terminal
uv run jarvis ask "¿Qué es la fotosíntesis?"
uv run jarvis serve                 # API en http://127.0.0.1:8000
uv run jarvis gui                   # interfaz en el navegador (requiere Node 22+)
```

## 5. Voces con TTSMaker

OpenJarvis no trae TTSMaker de serie; esta carpeta lo añade.

1. Consigue tu token de API en [ttsmaker.com](https://ttsmaker.com) (sección
   de API / desarrolladores) y guárdalo. Después abre una PowerShell nueva:

   ```powershell
   setx TTSMAKER_TOKEN "TU_TOKEN"
   ```

2. Instala el complemento (vuelve a ejecutarlo si haces `jarvis self-update`):

   ```powershell
   irm https://raw.githubusercontent.com/dportillarodriguez8-spec/david/refs/heads/claude/amazing-ramanujan-3f6d3z/openjarvis/ttsmaker/instalar-ttsmaker.ps1 | iex
   ```

3. Habla con Jarvis y escucha sus respuestas:

   ```powershell
   cd "$env:LOCALAPPDATA\OpenJarvis\src"
   uv run jarvis chat --voice
   ```

La sección `[speech]` de `config.toml` ya usa TTSMaker. Con `voice_id = ""`
elige la primera voz en español; para otra voz, pon su número de ttsmaker.com
(p. ej. `voice_id = "1502"`). `voice_speed` va de 0.5 a 2.0.

## Qué contiene `config.toml`

| Sección | Valor | Por qué |
|---|---|---|
| `engine` | `nim` | API de NVIDIA, sin GPU ni descargas |
| `intelligence` | `meta/llama-3.3-70b-instruct` | Modelo grande y rápido del catálogo de NVIDIA |
| `agent` | `simple` | Chat directo; cambia a `orchestrator` para usar herramientas |
| `server` | `127.0.0.1:8000` | Solo accesible desde tu PC |
| `security` | `personal` | Perfil recomendado por `jarvis doctor` |
| `speech` | `ttsmaker` | Voces de TTSMaker en español |

Otros modelos: lista completa en <https://build.nvidia.com/models>; pon su
nombre (p. ej. `nvidia/llama-3.3-nemotron-super-49b-v1`) en `default_model`.

### Alternativa local (sin internet)

Instala [Ollama](https://ollama.com/download), ejecuta `ollama pull qwen3.5:4b`
y en `config.toml` pon `default = "ollama"` y `default_model = "qwen3.5:4b"`.
