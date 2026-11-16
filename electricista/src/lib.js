import TL from './timeline.json';
import {C as BASE, ease, sp, lin} from '../../src/lib';
export {TL, ease, sp, lin};
export const FPS = 30;
export const fr = (s) => Math.round(s * FPS);
export const C = {...BASE, bgDark: '#121A33', bgDark2: '#1B2547', cyan: '#2EE6FF', magenta: '#FF4FD8', copper: '#E8934A',
  brown: '#8B5A2B', black: '#1D1D1D', gray: '#9AA0A6', blue: '#2F6FD6', gy: '#4CB050', gy2: '#F4D03F', panel: '#E6EAF2'};
export const BEAT = TL.beat * FPS; // fotogramas por pulso
export const GLOW = `0 0 18px ${C.cyan}, 0 0 4px ${C.cyan}`;
