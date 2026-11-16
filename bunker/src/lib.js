import {interpolate, spring, Easing} from 'remotion';
import TL from './timeline.json';
export {TL};
export const FPS = 30;
export const C = {yellow: '#FFD400', red: '#FF2D2D', black: '#0B0B0B', white: '#FFFFFF', green: '#3DFF7A', cyan: '#2EE6FF'};
export const ease = (f, a, b, from = 0, to = 1, e = Easing.bezier(0.33, 1, 0.68, 1)) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const sp = (f, d = 0, config = {damping: 12, stiffness: 180, mass: 0.6}) => spring({frame: f - d, fps: FPS, config});
export const fr = (sec) => Math.round(sec * FPS);
const norm = (w) => w.toLowerCase().replace(/[¡!¿?,.:]/g, '');
// instante (s) de una palabra dentro de la sección si (n-ésima aparición)
export const word = (si, w, nth = 0, key = 's') => TL.sections[si].words.filter((x) => norm(x.w) === w)[nth][key];
