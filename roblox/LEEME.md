# Roblox con Claude

Carpeta de trabajo para hacer juegos de Roblox. Trae las skills y dos conectores con Roblox Studio (Windows).

## Ponerlo en marcha en tu ordenador

1. Instala Roblox Studio y Node.js (versión LTS, de nodejs.org).
2. Abre esta carpeta en la app de Claude para escritorio, en la pestaña Code, y acepta los dos conectores cuando pregunte.
3. En Studio, para el conector oficial: Assistant > ... > Manage MCP Servers > activa "Enable Studio as MCP server".
4. Cierra Studio del todo y vuelve a abrirlo. El plugin del otro conector se instala solo y debe poner "Connected".

## Conectores (`.mcp.json`)

- `robloxstudio`: `@chrrxs/robloxstudio-mcp` 3.7.0 (MIT). Continúa a `boshyxd/robloxstudio-mcp`, que su autor archivó en junio de 2026 y que recomienda usar este en su lugar. Para usar el original, cambia el paquete por `robloxstudio-mcp@2.6.0`, quita `--auto-install-plugin` e instala su plugin a mano. No uses los dos a la vez.
- `Roblox_Studio`: el oficial, incluido en Roblox Studio.

Los dos pueden leer y cambiar el juego que tengas abierto: guarda una copia antes de cambios grandes.

## Skills (`.claude/skills`)

Todas con licencia MIT; los textos están en `licencias/`, con la versión exacta de cada una.

- EL4CTEO/roblox-skills: la base (Luau, datos, red, seguridad, interfaz, rendimiento, pruebas). Si dos skills se contradicen, manda esta.
- RoDesignerAI/roblox-skills: proceso completo, efectos, animación, cámaras, combate, interfaz móvil, Blender, tienda. Su `roblox-audio` no se copió porque la base ya trae una con ese nombre.
- AshExplained/roblox-skills: ideas, géneros, misiones, niveles, normas, accesibilidad y revisión de modelos gratuitos.
- TemporaryLooker22/Stud-UI-Clean-Roblox: interfaz estilo simulador con componentes hechos.
- VynoxGames/claude-roblox-blender-skill-uiverse: criaturas en Blender (necesita Blender).
