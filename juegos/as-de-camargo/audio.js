'use strict';
// Todo sintetizado; la música es original.
const Audio80 = { activo: true, musica: true,
  iniciar() {
    if (this.c) { this.c.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C();
    this.sal = c.createDynamicsCompressor(); this.vol = c.createGain(); this.vol.gain.value = this.activo ? .8 : 0; this.sal.connect(this.vol).connect(c.destination);
    const b = this.ruido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = c.createBufferSource(); n.buffer = b; n.loop = true; this.fm = c.createBiquadFilter(); this.fm.type = 'bandpass'; this.fm.frequency.value = 300; this.fm.Q.value = .6; this.gm = c.createGain(); this.gm.gain.value = 0; n.connect(this.fm).connect(this.gm).connect(this.sal);
    const lp = c.createBiquadFilter(); lp.frequency.value = 120; this.gp = c.createGain(); this.gp.gain.value = 0; n.connect(lp).connect(this.gp).connect(this.sal); n.start();
    const o = this.om = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 900; this.go = c.createGain(); this.go.gain.value = 0; o.connect(this.go).connect(this.sal); o.start();
    this.tono = c.createOscillator(); this.tono.type = 'square'; this.gt = c.createGain(); this.gt.gain.value = 0; this.tono.connect(this.gt).connect(this.sal); this.tono.start();
    this.mus = c.createGain(); this.mus.gain.value = this.musica ? .34 : 0; this.mus.connect(this.sal);
    const ec = c.createDelay(1); ec.delayTime.value = 60 / 132 * .75; const re = c.createGain(); re.gain.value = .33; this.eco = c.createGain(); this.eco.gain.value = .35; this.eco.connect(ec).connect(re).connect(ec); ec.connect(this.mus);
    this.dist = c.createWaveShaper(); const cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(x * 7); } this.dist.curve = cv; const f = c.createBiquadFilter(); f.frequency.value = 2600; const gd = c.createGain(); gd.gain.value = .15; this.dist.connect(f).connect(gd).connect(this.mus);
    this.paso = 0; this.prox = c.currentTime + .15; setInterval(() => this.secuencia(), 60);
  },
  silencio(v) { this.activo = !v; if (this.c) this.vol.gain.setTargetAtTime(v ? 0 : .8, this.c.currentTime, .05); },
  ponMusica(v) { this.musica = v; if (this.c) this.mus.gain.setTargetAtTime(v ? .34 : 0, this.c.currentTime, .1); },
  motor(on, vel, post) { if (!this.c) return; const t = this.c.currentTime, s = (g, v) => g.setTargetAtTime(v, t, .12); s(this.gm.gain, on ? .07 + vel / 4500 + (post ? .10 : 0) : 0); s(this.fm.frequency, 220 + vel * 2 + (post ? 250 : 0)); s(this.gp.gain, on ? (post ? .7 : .28) : 0); s(this.go.gain, on ? .006 : 0); s(this.om.frequency, 700 + vel * 3); },
  aviso(m) { if (!this.c) return; const t = this.c.currentTime, on = m === 'misil' ? (t * 8 % 1 < .5) : m === 'busca' ? (t * 5 % 1 < .4) : m === 'fijado'; this.tono.frequency.value = m === 'misil' ? 1250 : m === 'fijado' ? 980 : 640; this.gt.gain.setTargetAtTime(on ? (m === 'misil' ? .06 : .03) : 0, t, .008); },
  soplo(f0, f1, dur, g, tipo = 'lowpass', q = 1) { if (!this.c) return; const c = this.c, t = c.currentTime, n = c.createBufferSource(); n.buffer = this.ruido; const f = c.createBiquadFilter(); f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const a = c.createGain(); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + dur); n.connect(f).connect(a).connect(this.sal); n.start(t, Math.random()); n.stop(t + dur); },
  canon() { this.soplo(1800, 300, .07, .5); }, misil() { this.soplo(700, 3000, .5, .35, 'bandpass'); this.soplo(500, 80, 1.3, .7); }, explosion(d = 0) { const k = clamp(1 - d / 5000, .12, 1); this.soplo(900 * k + 100, 40, 1.8, 1.3 * k); }, golpe() { this.soplo(2500, 200, .16, .8, 'bandpass', 3); }, bengala() { this.soplo(3000, 900, .25, .25, 'bandpass'); }, pasada() { this.soplo(1800, 120, 1.4, 1.2); },
  nota(f, t, d, g, tipo = 'sawtooth', dest, corte = 3000) { const c = this.c, o = c.createOscillator(), a = c.createGain(), l = c.createBiquadFilter(); o.type = tipo; o.frequency.value = f; l.frequency.setValueAtTime(corte, t); l.frequency.exponentialRampToValueAtTime(Math.max(200, corte * .35), t + d); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.setValueAtTime(g, t + d * .7); a.gain.linearRampToValueAtTime(.0001, t + d); o.connect(l).connect(a).connect(dest || this.mus); o.start(t); o.stop(t + d + .02); return a; },
  anillo() { if (!this.c) return; const t = this.c.currentTime;[659, 988, 1319].forEach((f, i) => this.nota(f, t + i * .06, .25, .12, 'triangle', this.sal, 6000)); },
  secuencia() {
    const c = this.c; if (!this.musica || c.state !== 'running') { this.prox = c.currentTime + .1; return; } if (this.prox < c.currentTime - .5) this.prox = c.currentTime + .05; const S = 60 / 132 / 4, hz = n => 440 * Math.pow(2, (n - 69) / 12);
    while (this.prox < c.currentTime + .22) {
      const p = this.paso, t = this.prox, s = p % 16, comp = (p >> 4) % 8, sec = (p >> 7) % 3, R = [38, 38, 34, 36, 38, 41, 43, 36][comp]; // re menor
      if (s % 8 === 0 || (s === 6 && comp % 2)) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.95, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(this.mus); o.start(t); o.stop(t + .3); }
      const golpe = (f, d, g, tp) => { const n = c.createBufferSource(); n.buffer = this.ruido; const l = c.createBiquadFilter(); l.type = tp; l.frequency.value = f; const a = c.createGain(); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(l).connect(a).connect(this.mus); n.start(t, Math.random()); n.stop(t + d); };
      if (s === 4 || s === 12) { golpe(1500, .24, .75, 'bandpass'); this.nota(190, t, .1, .3, 'triangle'); } if (s % 2 === 0) golpe(8000, s % 4 === 2 ? .09 : .035, .18, 'highpass'); if (comp === 7 && s > 11) golpe(900 - s * 30, .16, .7, 'bandpass');
      if (s % 2 === 0) this.nota(hz(R + (s % 8 === 6 ? 12 : 0)), t, S * 1.7, .34, 'sawtooth', null, 900);
      if (s === 0) for (const n of [R + 24, R + 31, R + 36]) this.nota(hz(n), t, S * 15.5, .05, 'sawtooth', this.eco, 1500);
      if (sec > 0 && [0, 3, 6, 10].includes(s)) for (const n of [R + 12, R + 19]) this.nota(hz(n), t, S * (s === 10 ? 5 : 2.4), .28, 'sawtooth', this.dist, 4000);
      const mel = [[74, , , 77, , , 76, , 74, , , 72, , , 69, ,], [, , 69, , 72, , 74, , , , , , , , , ,], [70, , , 74, , , 77, , 76, , , 74, , , 72, ,], [, , 72, , 76, , 79, , , , , , 77, , 76, ,], [81, , , , 79, , 77, , 76, , , 77, , , 74, ,], [, , 72, , 74, , 77, , , , , , , , , ,], [79, , , 77, , , 74, , 77, , , 74, , , 72, ,], [76, , , , , , 74, , 72, , , , 71, , 73, ,]][comp][s];
      if (sec === 2 && mel) for (const dt of [-4, 5]) { const a = this.nota(hz(mel) * (1 + dt / 1700), t, S * 2.8, .10, 'sawtooth', null, 4500); a.connect(this.eco); }
      this.paso++; this.prox += S;
    }
  }
};
