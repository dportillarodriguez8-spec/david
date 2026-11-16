import TL from './timeline.json';
import {C as BASE, ease, sp, lin} from '../../src/lib';
export {TL, ease, sp, lin};
export const C = {...BASE, grass: '#8CCB6B', grass2: '#6FB152', soil: '#C98E64', soil2: '#A8714B', sky: '#BFE3F2', zgreen: '#A9D88F', blue: '#2F6FD6', bp: '#1F4E9B'};
export const FPS = 30;
export const fr = (s) => Math.round(s * FPS);
const norm = (w) => w.toLowerCase().replace(/[¡!¿?,.:]/g, '');
export const word = (si, w, nth = 0, key = 's') => TL.sections[si].words.filter((x) => norm(x.w) === w)[nth][key];
export const mouthAt = (f) => TL.mouth[Math.max(0, Math.min(TL.mouth.length - 1, f))] || 0;
