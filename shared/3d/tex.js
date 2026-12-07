import * as THREE from 'three';
/* Texturas y geometrías procedurales realistas (tierra, roca, hoja) con caché. */
const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const C = {};
const canvasTex = (key, w, h, paint, srgb = true) => { if (C[key]) return C[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return (C[key] = t); };
const speckle = (g, w, h, r, n, cols, rmax) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.arc(r() * w, r() * h, 0.5 + r() * rmax, 0, 7); g.fill(); } };
export const soilMap = (wet) => canvasTex('soil' + (wet ? 'w' : ''), 1024, 1024, (g, w, h) => { const r = rng(5); g.fillStyle = wet ? '#4E3826' : '#9A7A55'; g.fillRect(0, 0, w, h); speckle(g, w, h, r, 30000, wet ? ['#3A2818', '#5E4630', '#6A5038', '#2E2014'] : ['#B8946A', '#7E5E3E', '#C9AA80', '#6A4E32', '#D8C0A0'], 2.2); });
export const soilBump = () => canvasTex('soilb', 1024, 1024, (g, w, h) => { const r = rng(8); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); speckle(g, w, h, r, 26000, ['#404040', '#B0B0B0', '#E0E0E0', '#202020'], 2.5); }, false);
export const rockMap = (wet) => canvasTex('rock' + (wet ? 'w' : ''), 512, 512, (g, w, h) => { const r = rng(3); g.fillStyle = wet ? '#4A4A50' : '#9C958A'; g.fillRect(0, 0, w, h); speckle(g, w, h, r, 9000, wet ? ['#3A3A40', '#5A5A62', '#2A2A30'] : ['#B0A89C', '#857E74', '#C4BCB0', '#6E685F'], 3); });
const noise3 = (x, y, z) => Math.sin(x * 3.1 + Math.sin(y * 2.3)) * Math.cos(y * 2.7 + Math.sin(z * 3.7)) * Math.sin(z * 2.9 + x * 1.3);
const G = {};
/** Piedra irregular (icosaedro desplazado con ruido). */
export const rockGeo = (seed = 1) => {
  if (G['r' + seed]) return G['r' + seed];
  const g = new THREE.IcosahedronGeometry(1, 5); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = noise3(v.x * 1.7 + seed, v.y * 1.7 - seed, v.z * 1.7) * 0.22 + noise3(v.x * 5 + seed, v.y * 5, v.z * 5 - seed) * 0.06; v.multiplyScalar(1 + n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return (G['r' + seed] = g);
};
/** Hoja con forma, nervios y transparencia. */
export const leafMap = () => canvasTex('leaf', 256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2E6E2A'); gr.addColorStop(0.5, '#4FA34E'); gr.addColorStop(1, '#2E6E2A'); g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, 4); g.bezierCurveTo(w * 1.05, h * 0.3, w * 0.9, h * 0.8, w / 2, h - 4); g.bezierCurveTo(w * 0.1, h * 0.8, -w * 0.05, h * 0.3, w / 2, 4); g.fill(); g.strokeStyle = 'rgba(200,240,170,0.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h - 10); g.stroke(); g.lineWidth = 2; for (let i = 1; i < 9; i++) { const y = h * i / 10; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w * 0.15, y - 50); g.moveTo(w / 2, y); g.lineTo(w * 0.85, y - 50); g.stroke(); } });
