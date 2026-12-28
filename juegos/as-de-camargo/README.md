# As de Camargo

Juego 3D de cazas sobre el valle de Camargo y la bahía de Santander. Es independiente de Studyverse.

```bash
cd juegos/as-de-camargo && python3 -m http.server 8123
```

Abre <http://localhost:8123>. Hace falta un servidor: abriendo el archivo directamente el navegador bloquea las texturas.

- `mundo.js`: terreno, mar, cielo, edificios, árboles e hitos. `aviones.js`: modelos y efectos. `juego.js`: vuelo, combate y misiones. `hud.js`, `audio.js`.
- `geometria.js`: geometría procedural de edificios (6 tipos), árboles (3 especies con dos niveles de detalle), torres eléctricas con catenarias y depósitos. `tendidos.js`: su posición real.
- `atmosfera.js`: dispersión de Rayleigh y Mie con ozono, en una tabla que usan cielo, bruma, mar y reflejos.
- `texturas.js`: ocho materiales PBR generados al arrancar (normal, rugosidad, albedo y metalizado).
- `mar.js`, `nubes.js`, `particulas.js`, `post.js`: olas de Gerstner, nubes volumétricas, partículas en GPU y posproceso (bloom, desenfoque).
- `sombras.js`: sombras del sol en dos mapas que siguen a la cámara.
- `trafico.js`: coches, furgonetas, autobuses y camiones que recorren la red viaria alrededor de la cámara, y coches aparcados.
- `vias.js`, `calles.js`: red viaria real como grafo. Para tráfico: `Vias.punto(arista, s)`, `Vias.salidas(arista, nodo)`, `Vias.cercana(x, z)`; cada arista lleva tipo, ancho, sentido y nombre. Las zonas con más detalle son Escobedo, Maliaño y Santander.
- `datos.js`: alturas y 40.691 edificios en binario base64. `satelite.jpg`, `mascara.png` (agua, bosque, zona urbana).
- Zona: UTM 30N, E 421760–442240, N 4798000–4818480. Relieve exagerado un 35 % (`VE`).

## Datos y licencias

Contiene datos Copernicus Sentinel modificados (2025) · ESA WorldCover 2021 (CC BY 4.0) · Mapzen/Tilezen Terrain Tiles · Overture Maps, © colaboradores de OpenStreetMap (ODbL) · three.js r160 (MIT).

El portaaviones, el ferry, los pilotos y la historia son ficticios.
