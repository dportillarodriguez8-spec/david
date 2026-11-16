import {interpolate, spring, Easing} from 'remotion';
import TL from './timeline.json';

export {TL};
export const FPS = 30;
export const C = {
  bg: '#F6D4C1',
  bg2: '#F2C3AB',
  navy: '#1E2A4A',
  navy2: '#2B3A67',
  orange: '#FF7A2F',
  orange2: '#FF9A4D',
  cream: '#FFF6EE',
  white: '#FFFFFF',
  teal: '#3BB7B0',
  teal2: '#2A8F8A',
  yellow: '#FFD34D',
  red: '#E8505B',
  pink: '#FF9AA2',
  skin: '#FFE2CC',
  fuel: '#F7B32B',
  fuel2: '#E38B12',
  air: '#5BC0F8',
  steel: '#C9D2E3',
  steel2: '#97A3BC',
};

export const EASE = Easing.bezier(0.33, 1, 0.68, 1);
export const ease = (f, a, b, from = 0, to = 1, easing = EASE) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
export const lin = (f, inp, out) =>
  interpolate(f, inp, out, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const sp = (frame, delay = 0, config = {damping: 11, stiffness: 140, mass: 0.7}) =>
  spring({frame: frame - delay, fps: FPS, config});

export const sceneStart = (k) => Math.round(TL.scenes[k].start * FPS);
export const sceneLen = (k) => Math.round(TL.scenes[k].end * FPS) - sceneStart(k);
// convierte un instante absoluto (s) en fotograma local de la escena k
export const at = (k, sec) => Math.round(sec * FPS) - sceneStart(k);
export const mouthAt = (absFrame) => TL.mouth[Math.max(0, Math.min(TL.mouth.length - 1, absFrame))] || 0;
