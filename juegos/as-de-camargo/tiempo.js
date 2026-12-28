'use strict';
const Luz = { hora: 19.6, noche: 0, reloj() { const h = ((this.hora % 24) + 24) % 24, m = h % 1 * 60 | 0; return (h | 0) + ':' + String(m).padStart(2, '0'); }, actualizar() { } };
const Clima = { lluvia: 0, mojado: 0, viento: .3, niebla: 0, actualizar() { } };
