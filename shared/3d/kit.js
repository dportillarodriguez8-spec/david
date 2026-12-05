// Utilidades comunes para escenas 3D de la serie
import {interpolate, Easing} from 'remotion';
export const E = Easing.bezier(0.45, 0, 0.25, 1);
export const lerp = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
export const L3 = (f, a, b, p, q) => [0, 1, 2].map((i) => lerp(f, a, b, p[i], q[i]));
/** Varios planos de cámara dentro de una escena: [{t, c0, c1, l0, l1, fov}] */
export const shots = (f, L, list) => { let i = 0; while (i < list.length - 1 && f >= list[i + 1].t) i++; const S = list[i]; const end = i < list.length - 1 ? list[i + 1].t : L; return {cam: L3(f, S.t, end, S.c0, S.c1), look: L3(f, S.t, end, S.l0, S.l1 || S.l0), fov: S.fov || 45}; };
