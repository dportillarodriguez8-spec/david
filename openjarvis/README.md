# OpenJarvis — instalación y configuración

[OpenJarvis](https://github.com/open-jarvis/OpenJarvis) es un asistente de IA
personal que funciona en local (con Ollama), sin depender de APIs en la nube.

## 1. Instalar en Windows

Requisitos: Windows 10/11, **Python 3.11–3.13** (no 3.14) y `git`.

Opción A — aplicación de escritorio (la más fácil): descarga el `.exe` de la
[última release](https://github.com/open-jarvis/OpenJarvis/releases/latest).

Opción B — línea de comandos, en PowerShell:

```powershell
irm https://open-jarvis.github.io/OpenJarvis/install.ps1 | iex
```

Instala `uv`, clona OpenJarvis en `%LOCALAPPDATA%\OpenJarvis\src` y sus
dependencias. Instala también [Ollama](https://ollama.com/download) si no lo tienes.

## 2. Configurar

Copia el fichero de configuración de esta carpeta:

```powershell
mkdir "$env:USERPROFILE\.openjarvis" -Force
copy openjarvis\config.toml "$env:USERPROFILE\.openjarvis\config.toml"
```

Descarga el modelo que usa la configuración:

```powershell
ollama pull qwen3.5:4b
```

Comprueba que todo está bien:

```powershell
cd "$env:LOCALAPPDATA\OpenJarvis\src"
uv run jarvis doctor
```

Debe salir `Engine: ollama` y `Default model` en verde.

## 3. Usar

```powershell
uv run jarvis                       # chat en la terminal
uv run jarvis ask "¿Qué es la fotosíntesis?"
uv run jarvis serve                 # API en http://127.0.0.1:8000
uv run jarvis gui                   # interfaz en el navegador (requiere Node 22+)
```

Otros perfiles listos: `jarvis init --preset deep-research --force`
(investigación con citas) o `--preset code-assistant` (código, ficheros, shell).

## Qué contiene `config.toml`

| Sección | Valor | Por qué |
|---|---|---|
| `engine` | `ollama` | Modelo local, gratis y privado |
| `intelligence` | `qwen3.5:4b` | Rápido en PCs normales; cambia a `qwen3.5:9b` si tienes GPU |
| `agent` | `simple` | Chat directo sin herramientas |
| `server` | `127.0.0.1:8000` | Solo accesible desde tu PC |
| `security` | `personal` | Perfil recomendado por `jarvis doctor` |
