// Utilidades por proyecto a partir de su timeline
export const makeHelpers = (TL) => {
  const fr = (s) => Math.round(s * 30);
  const sStart = (k) => fr(TL.scenes[k].start);
  const sLen = (k) => fr(TL.scenes[k].end) - sStart(k);
  const at = (k, sec) => fr(sec) - sStart(k);           // instante absoluto -> fotograma local de la escena k
  const ev = (k, name) => at(k, TL.ev[name]);
  const mouth = (k, f) => TL.mouth[Math.max(0, Math.min(TL.mouth.length - 1, f + sStart(k)))] || 0;
  return {fr, sStart, sLen, at, ev, mouth};
};
