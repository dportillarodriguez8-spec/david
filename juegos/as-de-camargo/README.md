# As de Camargo

Juego 3D de mundo abierto en Camargo, la bahía de Santander y la carretera hasta Reinosa: a pie, en coche, en moto o en caza, con ciclo de día y noche y lluvia. Es independiente de Studyverse.

```bash
cd juegos/as-de-camargo && python3 -m http.server 8123
```

Abre <http://localhost:8123>. Hace falta un servidor: abriendo el archivo directamente el navegador bloquea las texturas.

- `mundo.js`: terreno, mar, cielo, edificios, árboles e hitos. `aviones.js`: modelos y efectos. `juego.js`: vuelo, combate y misiones. `hud.js`, `audio.js`.
- `geometria.js`: geometría procedural de edificios (6 tipos), árboles (3 especies con dos niveles de detalle), torres eléctricas con catenarias y depósitos. `tendidos.js`: su posición real.
- `atmosfera.js`: dispersión de Rayleigh y Mie con ozono, en una tabla que usan cielo, bruma, mar y reflejos.
- `texturas.js`: carga los materiales fotográficos y los aplica a avión, edificios, árboles y puentes.
- `mar.js`, `nubes.js`, `particulas.js`, `post.js`: olas de Gerstner, nubes volumétricas, partículas en GPU y posproceso (bloom, desenfoque).
- `materiales.jpg`, `relieves.jpg`, `hojas.png`: 13 materiales a 1024 px (color relativo y normal+rugosidad) hechos con fotografías CC0 de [Poly Haven](https://polyhaven.com) y [ambientCG](https://ambientcg.com): Concrete034, CorrugatedSteel009, PaintedPlaster017, Metal049A, grass_path_3, forrest_ground_01, forrest_ground_03, sand_01, red_bricks_04, stone_brick_wall_001, mossy_rock, rock_05 y bark_brown_02. Las hojas están dibujadas por código.
- `sombras.js`: sombras del sol y mapa de luz nocturna (`Luces`: farolas y faros).
- `tiempo.js`: hora del día (`Luz`, 1 hora de juego = 2 minutos) y tiempo (`Clima`: lluvia, asfalto mojado, niebla).
- `calle.js`: mundo abierto, física de los diez vehículos (`FIS`), choques, personaje a pie y cámara. `taller.js`, `vehiculos.js`: modelos.
- `personaje.js`, `persona.js`, `persona/`: figura humana, ropa, pelo y movimientos capturados. `creador.js`: panel de personaje y garaje. `gente.js`: peatones.
- `mapa.js`: mapa y cálculo de rutas. `encargos.js`: carreras, reparto y derrapes. `objetos.js`: mobiliario que se puede golpear. `sonido.js`: motores y ambiente.
- `reinosa.js`, `reinosa.jpg`, `reinosa_m.png`, `lejos.jpg`: corredor de la A-67 y la N-611 hasta Reinosa.
- `trafico.js`: coches, furgonetas, autobuses y camiones que recorren la red viaria alrededor de la cámara, y coches aparcados.
- `vias.js`, `calles.js`: red viaria real como grafo. Para tráfico: `Vias.punto(arista, s)`, `Vias.salidas(arista, nodo)`, `Vias.cercana(x, z)`; cada arista lleva tipo, ancho, sentido y nombre. Las zonas con más detalle son Escobedo, Maliaño y Santander.
- `datos.js`: alturas y 40.691 edificios en binario base64. `satelite.jpg`, `mascara.png` (agua, bosque, zona urbana).
- Zona: UTM 30N, E 421760–442240, N 4798000–4818480. Relieve exagerado un 35 % (`VE`).

## Datos y licencias

Contiene datos Copernicus Sentinel modificados (2025) · ESA WorldCover 2021 (CC BY 4.0) · Mapzen/Tilezen Terrain Tiles · Overture Maps, © colaboradores de OpenStreetMap (ODbL) · three.js r160 (MIT) · figura humana de MakeHuman (CC0).

Movimientos: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

El portaaviones, el ferry, los pilotos y la historia son ficticios.
