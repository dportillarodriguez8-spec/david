'use strict';
const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), EJE = { x: V(1), y: V(0, 1), z: V(0, 0, 1) };
const TACTIL = matchMedia('(pointer:coarse)').matches;
const guarda = { leer(k, d) { try { const v = localStorage.getItem('asdecamargo.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, poner(k, v) { try { localStorage.setItem('asdecamargo.' + k, JSON.stringify(v)); } catch { } } };
const op = (o => { if (o.desenfoque === null) o.desenfoque = o.calidad === 'alta'; return o; })(Object.assign({ asistido: true, invertir: false, calidad: TACTIL ? 'media' : 'alta', musica: true, desenfoque: null }, guarda.leer('op', {})));

const J = { estado: 'carga', modo: null, t: 0, puntos: 0, derribos: 0, bandidos: [], misiles: [], balas: [], bengalas: [], vista: 0, sacude: 0, lento: 1 };
const ent = { p: 0, r: 0, g: 0, turbo: false, freno: false, canon: false }, tec = {};
const yo = { pos: V(), q: new THREE.Quaternion(), fwd: V(0, 0, -1), up: V(0, 1), der: V(1), vel: 0, p: 0, r: 0, y: 0, g: 1 };

// ---------- controles ----------
const ACC = { KeyX: 'misil', Enter: 'misil', KeyC: 'bengala', KeyT: 'blanco', Tab: 'blanco', KeyV: 'vista', KeyQ: 'tonelI', KeyE: 'tonelD', KeyP: 'pausa', Escape: 'pausa', KeyN: 'sonido', KeyM: 'musica' };
const ACCP = { KeyF: 'subir', Enter: 'subir', KeyE: 'encargo', KeyV: 'vista', KeyM: 'mapa', Tab: 'mapa', Space: 'saltar', KeyH: 'claxon', KeyL: 'luces', KeyC: 'cine', KeyR: 'rescate', KeyG: 'panel', KeyP: 'pausa', Escape: 'pausa', KeyN: 'sonido', KeyJ: 'musica', KeyT: 'hora', KeyY: 'tiempo' };
const enMundo = () => J.modo === 'mundo', aPieDeCalle = () => enMundo() && Calle.quien !== 'avion';
addEventListener('keydown', e => {
  if (J.estado === 'mapa' || J.estado === 'panel') { if (['Escape', 'KeyM', 'Tab', 'KeyG'].includes(e.code) && !(J.estado === 'panel' && e.code === 'Tab')) { e.preventDefault(); if (J.estado === 'mapa') Mapa.abrir(false); else Creador.abrir(false); } return; }
  if (J.estado === 'juego' && (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Tab')) e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey) return; tec[e.code] = true;
  const A = aPieDeCalle() ? ACCP : enMundo() ? { ...ACC, KeyF: 'subir', KeyM: 'mapa', KeyJ: 'musica' } : ACC;
  if (A[e.code] && (J.estado === 'juego' || J.estado === 'pausa')) { if (J.estado === 'pausa' && A[e.code] !== 'pausa') return; accion(A[e.code]); }
});
addEventListener('keyup', e => { tec[e.code] = false; if (e.code === 'KeyH') Sonido.bocina(false); });
addEventListener('blur', () => { for (const k in tec) tec[k] = false; if (J.estado === 'juego') pausar(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && J.estado === 'juego') pausar(true); });
const pal = { x: 0, y: 0, id: null }, bot = {};
let mandoPrev = [];
function leerEntrada() {
  let r = (tec.ArrowRight || tec.KeyD ? 1 : 0) - (tec.ArrowLeft || tec.KeyA ? 1 : 0), p = (tec.ArrowDown || tec.KeyS ? 1 : 0) - (tec.ArrowUp || tec.KeyW ? 1 : 0);
  if (pal.id !== null) { r = pal.x; p = pal.y; }
  let tu = tec.ShiftLeft || tec.ShiftRight || bot.turbo, fr = tec.KeyZ || tec.ControlLeft || bot.freno, ca = tec.Space || bot.canon;
  let gp = null; try { gp = [...(navigator.getGamepads?.() || [])].find(Boolean); } catch { }
  if (gp) {
    const z = v => Math.abs(v) < .14 ? 0 : v; if (z(gp.axes[0]) || z(gp.axes[1])) { r = z(gp.axes[0]); p = z(gp.axes[1]); }
    const b = i => !!gp.buttons[i]?.pressed; tu = tu || b(7); fr = fr || b(6); ca = ca || b(0);
    [[2, 'misil'], [1, 'bengala'], [3, 'blanco'], [4, 'tonelI'], [5, 'tonelD'], [9, 'pausa'], [8, 'vista']].forEach(([i, a]) => { if (b(i) && !mandoPrev[i]) accion(a); mandoPrev[i] = b(i); });
  }
  ent.r = clamp(r, -1, 1); ent.p = clamp(op.invertir ? -p : p, -1, 1); ent.turbo = !!tu; ent.freno = !!fr; ent.canon = !!ca;
}
function accion(a) {
  if (a === 'pausa') return pausar(J.estado === 'juego'); if (a === 'sonido') { Audio80.silencio(Audio80.activo); return radio('', Audio80.activo ? 'Sonido activado' : 'Sonido apagado', 1.5); }
  if (a === 'musica') { op.musica = !op.musica; Audio80.ponMusica(op.musica); guarda.poner('op', op); return; }
  if (J.estado !== 'juego') return;
  if (enMundo()) {
    if (a === 'mapa') return Mapa.abrir(true); if (a === 'subir') return Calle.subir();
    if (aPieDeCalle()) {
      if (a === 'encargo') Encargos.empieza(); if (a === 'vista') { Calle.cine = false; Calle.cam.vista = (Calle.cam.vista + 1) % 3; } if (a === 'saltar' && Calle.quien === 'pie') Calle.pie.salta = true; if (a === 'claxon' && Calle.veh) Sonido.bocina(true, Calle.veh); if (a === 'luces' && Calle.veh) { Calle.veh.luces = !Calle.veh.luces; }
      if (a === 'cine') { Calle.cine = !Calle.cine; Calle.plano = null; } if (a === 'rescate') { if (Calle.veh && Calle.veh.salud < 60 && Calle.veh.vel < 2) { Calle.repara(); radio('', 'Vehículo reparado', 2); } else Calle.rescata('Recolocado en la carretera'); } if (a === 'panel') Creador.abrir(true); if (a === 'hora') { Luz.salta?.(3); } if (a === 'tiempo') Clima.cambia?.(); return;
    }
  }
  if (yo.muerto) return;
  if (a === 'misil') lanzarMisil(); if (a === 'bengala') soltarBengalas(); if (a === 'blanco') siguienteBlanco(); if (a === 'vista') J.vista = (J.vista + 1) % 2;
  if ((a === 'tonelI' || a === 'tonelD') && !yo.suelo && !yo.tonel) yo.tonel = { d: a === 'tonelD' ? 1 : -1, a: 0 };
}

// ---------- escena ----------
const lienzo = $('escena'), render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
render.toneMapping = THREE.NoToneMapping; let escala = Math.min(devicePixelRatio || 1, op.calidad === 'alta' ? 2 : 1.25);
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, 2, 62000); let ANCHO = 1, ALTO = 1;
const LIMITE = [-36000, 11000, -11000, 54000]; // zona de vuelo en metros: del Abra del Pas al Ebro
{ const px = op.calidad === 'alta' ? 2.4e6 : 1.1e6; escala = Math.min(escala, Math.max(.6, Math.sqrt(px / (innerWidth * innerHeight)))); } const ESC0 = escala; // tope de píxeles: una pantalla 4K no puede costar cuatro veces más
function medir() { ANCHO = innerWidth; ALTO = innerHeight; render.setPixelRatio(escala); render.setSize(ANCHO, ALTO, false); cam.aspect = ANCHO / ALTO; cam.updateProjectionMatrix(); Post.medir(); if (Humo.alto) Humo.alto.value = ALTO * escala * .8; HUD.medir(); }
let aros = [], cintas = [], balasM, sombra;

function guiar(e, dir, giro, dt) { // orienta una nave hacia dir alabeando en el viraje
  const f = e.fwd, ang = f.angleTo(dir), der = V().crossVectors(f, EJE.y).normalize(), lado = dir.dot(der);
  if (ang > 1e-4) { const eje = V().crossVectors(f, dir); if (eje.lengthSq() < 1e-8) eje.copy(EJE.y); f.applyAxisAngle(eje.normalize(), Math.min(ang, giro * dt)).normalize(); }
  f.y = clamp(f.y, -.8, .8); f.normalize(); e.alabeo = lerp(e.alabeo || 0, clamp(lado * 4, -1.35, 1.35), 1 - Math.exp(-dt * 2.8));
  orientar(e.q, f, e.alabeo);
}
const _m = new THREE.Matrix4(), _c = V(); function orientar(q, f, al) { _m.lookAt(_c.set(0, 0, 0), f, EJE.y); q.setFromRotationMatrix(_m).multiply(new THREE.Quaternion().setFromAxisAngle(EJE.z, -al)); }
function ejes() { yo.fwd.set(0, 0, -1).applyQuaternion(yo.q); yo.up.set(0, 1, 0).applyQuaternion(yo.q); yo.der.set(1, 0, 0).applyQuaternion(yo.q); }

// ---------- jugador ----------
function colocar(pos, f, vel, suelo) { yo.pos.copy(pos); orientar(yo.q, f.clone().normalize(), 0); ejes(); yo.vel = vel; yo.suelo = !!suelo; yo.muerto = 0; yo.vida = 100; yo.municion = 6; yo.recarga = 0; yo.beng = 4; yo.recB = 0; yo.p = yo.r = 0; yo.tonel = null; yo.g = 1; yo.fijo = 0; yo.inv = 3; yo.obj.visible = true; cintas.forEach(c => c.limpiar()); camPos.copy(yo.pos).addScaledVector(yo.fwd, -30).add(V(0, 7, 0)); camUp.set(0, 1, 0); }
function enCabecera() { const p = PISTA.a.clone().addScaledVector(PISTA.dir, 180); p.y = altura(p.x, p.z) + 2.4; colocar(p, PISTA.dir, 0, true); }
const pistaCerca = () => yo.pos.distanceTo(PISTA.a.clone().lerp(PISTA.b, .5)) < 5000 && Math.abs((yo.pos.x - PISTA.a.x) * PISTA.dir.z - (yo.pos.z - PISTA.a.z) * PISTA.dir.x) < 250 && Math.abs(yo.fwd.x * PISTA.dir.x + yo.fwd.z * PISTA.dir.z) > .8;
const agl = () => yo.pos.y - Math.max(0, altura(yo.pos.x, yo.pos.z));
function volar(dt) {
  yo.p = lerp(yo.p, ent.p, 1 - Math.exp(-dt * 6)); yo.r = lerp(yo.r, ent.r, 1 - Math.exp(-dt * 7)); yo.inv -= dt;
  const giraL = (e, a) => yo.q.multiply(new THREE.Quaternion().setFromAxisAngle(e, a)), giraM = (e, a) => yo.q.premultiply(new THREE.Quaternion().setFromAxisAngle(e, a));
  if (yo.suelo) {
    const obj = ent.turbo ? 200 : ent.freno ? 0 : yo.vel > 5 ? yo.vel - 2 : 0; yo.vel += clamp(obj - yo.vel, -28 * dt, 26 * dt); if (!ent.turbo && !ent.freno) yo.vel = Math.max(0, yo.vel - 3 * dt);
    giraM(EJE.y, -yo.r * .5 * dt * clamp(yo.vel / 20, 0, 1)); if (yo.vel > 72 && yo.p > .15) giraL(EJE.x, yo.p * .28 * dt); else if (yo.fwd.y > .002) giraL(EJE.x, -.2 * dt);
    ejes(); yo.pos.addScaledVector(yo.fwd, yo.vel * dt); const y = altura(yo.pos.x, yo.pos.z) + 2.4;
    if (yo.fwd.y > .075 && yo.vel > 75) { yo.suelo = false; yo.pos.y = y + .6; } else yo.pos.y = y;
    if (!enPista(yo.pos.x, yo.pos.z)) { if (yo.vel > 45) return morir('Te has salido de la pista'); yo.vel *= Math.exp(-dt * 1.5); }
    if (yo.vel < 3 && J.t > 5 && (yo.vida < 100 || yo.municion < 6)) { yo.vida = 100; yo.municion = 6; yo.beng = 4; radio('Tierra', 'Reparado y rearmado. A volar.', 4); }
  } else {
    const auto = clamp(yo.vel / 160, .35, 1), vert = Math.abs(yo.fwd.y); let ro = yo.r * 3.4;
    const banco = Math.atan2(-yo.der.y, yo.up.y);
    if (op.asistido) {
      if (yo.up.y > 0 && ro * banco > 0) ro *= clamp((1.42 - Math.abs(banco)) * 3, 0, 1);
      if (Math.abs(ent.r) < .08) { if (yo.up.y > 0) ro += -banco * 1.9 * (1 - vert) * (1 - .8 * Math.abs(yo.p)); else if (Math.abs(yo.p) < .2) ro += (banco > 0 ? -1 : 1) * 2.6 * (1 - vert); }
    }
    if (yo.tonel) { const d = 7.2 * dt; yo.tonel.a += d; giraL(EJE.z, -yo.tonel.d * d); yo.pos.addScaledVector(V().crossVectors(yo.fwd, EJE.y).normalize(), yo.tonel.d * 45 * dt); if (yo.tonel.a >= Math.PI * 2) yo.tonel = null; } else giraL(EJE.z, -ro * dt);
    giraL(EJE.x, yo.p * (yo.p > 0 ? 1.12 : .7) * auto * dt);
    if (!yo.tonel) giraM(EJE.y, Math.sin(banco) * -.58 * auto * (1 - vert * .7) * dt); // viraje coordinado
    if (op.asistido && !yo.tonel && !(yo.vel < 175 && pistaCerca())) { // recuperación automática cerca del suelo
      let pel = 0; for (const t of [.7, 1.3, 2]) { const x = yo.pos.x + yo.fwd.x * yo.vel * t, z = yo.pos.z + yo.fwd.z * yo.vel * t; pel = Math.max(pel, clamp((altura(x, z) + 34 - yo.pos.y - yo.fwd.y * yo.vel * t) / 60, 0, 1)); }
      yo.salva = lerp(yo.salva || 0, pel, 1 - Math.exp(-dt * 9)); if (yo.salva > .02 && yo.fwd.y < .7) { const lat = V().crossVectors(yo.fwd, EJE.y); if (lat.lengthSq() > .01) giraM(lat.normalize(), yo.salva * 1.25 * dt); }
    }
    yo.q.normalize(); ejes();
    const meta = ent.turbo ? 400 : ent.freno ? 105 : 220; yo.vel += (meta - yo.vel) * (1 - Math.exp(-dt * (ent.turbo ? .55 : .7))) - 11 * yo.fwd.y * dt - Math.abs(yo.p) * yo.vel * .035 * dt;
    yo.vel = clamp(yo.vel, 50, 520); if (yo.vel < 78) giraM(yo.der, -.35 * dt);
    yo.pos.addScaledVector(yo.fwd, yo.vel * dt); yo.g = lerp(yo.g, 1 + (Math.max(0, yo.p) * 1.12 + Math.abs(Math.sin(banco)) * .5) * auto * yo.vel / 45, 1 - Math.exp(-dt * 5));
    const Z = LIMITE, px = yo.pos.x, pz = yo.pos.z, lim = Math.max(Z[0] - px, px - Z[1], Z[2] - pz, pz - Z[3]); J.fuera = lim > 0; if (lim > 800) { const c = V(clamp(px, Z[0] + 6000, Z[1] - 6000) - px, 0, clamp(pz, Z[2] + 6000, Z[3] - 6000) - pz).normalize(), d = V(yo.fwd.x, 0, yo.fwd.z).normalize(), cr = d.x * c.z - d.z * c.x; giraM(EJE.y, -(d.dot(c) < 0 && Math.abs(cr) < .3 ? 1 : cr) * .9 * dt); }
    if (yo.pos.y > 5200) giraM(V().crossVectors(yo.fwd, EJE.y).normalize(), -.8 * dt * Math.max(0, yo.fwd.y + .1));
    const suelo = altura(yo.pos.x, yo.pos.z), h = yo.pos.y - suelo;
    if (h < 2.4) { if (enPista(yo.pos.x, yo.pos.z) && yo.fwd.y * yo.vel > -16 && yo.up.y > .86 && yo.vel < 175) { yo.suelo = true; orientar(yo.q, V(yo.fwd.x, 0, yo.fwd.z).normalize(), 0); Audio80.golpe(); J.sacude = .5; radio('Torre', 'Toma confirmada. Frena con ' + (TACTIL ? 'FRENO' : 'Z') + '.', 4); } else morir(suelo < 1 ? 'Al agua' : 'Contra el terreno'); }
    else if (h < 95 && yo.vel > 200 && J.modo) { J.rasante = (J.rasante || 0) + dt; J.puntos += dt * 120; if (suelo < 1 && h < 34) { const a = V(yo.pos.x, 1, yo.pos.z); Humo.emitir('agua', a, a.clone().addScaledVector(yo.fwd, -yo.vel * dt), 0, 12, 0, 13, 14, .8, 1); } } else J.rasante = 0;
  }
  yo.recarga += dt; if (yo.municion < 6 && yo.recarga > 9) { yo.municion++; yo.recarga = 0; } yo.recB += dt; if (yo.beng < 4 && yo.recB > 10) { yo.beng++; yo.recB = 0; }
  if (ent.canon && !yo.suelo) { yo.cad = (yo.cad || 0) - dt; while (yo.cad <= 0) { yo.cad += .055; const lado = (yo.lc = -(yo.lc || 1)) * .6; const d = yo.fwd.clone(); if (J.adel && J.adel.ang < .075) d.copy(J.adel.p).sub(yo.pos).normalize(); d.x += azar(-.003, .003); d.y += azar(-.003, .003); d.z += azar(-.003, .003); bala(yo.pos.clone().addScaledVector(yo.fwd, 9).addScaledVector(yo.der, lado), d.normalize().multiplyScalar(1250 + yo.vel), true); Audio80.canon(); J.sacude = Math.max(J.sacude, .10); } } else yo.cad = 0;
}
function herir(d, de) { if (yo.muerto || yo.inv > 0 || J.estado !== 'juego') return; yo.vida -= d; J.dolor = 1; J.sacude = Math.max(J.sacude, d / 28); Audio80.golpe(); if (yo.vida <= 0) morir(de || 'Derribado'); }
function morir(por) {
  if (yo.muerto) return; yo.muerto = .01; yo.obj.visible = false; yo.vida = 0; J.sacude = 1.6; if (altura(yo.pos.x, yo.pos.z) < 1 && yo.pos.y < 6) Humo.salpicon(yo.pos); Humo.explosion(yo.pos, 1.5); Audio80.explosion(); J.vidas--; J.misiles.forEach(m => { if (m.obj === yo) m.fin = true; });
  cartel(por, J.vidas > 0 ? (J.vidas === 1 ? 'Te queda un avión' : 'Te quedan ' + J.vidas + ' aviones') : 'Sin aviones', 3);
}

// ---------- armas ----------
function bala(p, v, mia) { J.balas.push({ p, v, mia, t: 1.35 }); }
function siguienteBlanco() { const L = J.bandidos.filter(b => !b.muerto).sort((a, b) => a.pos.distanceTo(yo.pos) - b.pos.distanceTo(yo.pos)); if (L.length) { J.blanco = L[(L.indexOf(J.blanco) + 1) % L.length]; yo.fijo = 0; } }
function lanzarMisil() {
  if (yo.suelo || yo.municion < 1) return; const b = J.blanco, ok = b && !b.muerto && yo.fijo >= 1; if (!ok && J.modo !== 'libre') { radio('', b ? 'Sin blanco fijado' : 'Sin blanco', 1.2); return; }
  yo.municion--; yo.recarga = 0; const m = nuevoMisil(yo.pos.clone().addScaledVector(yo.up, -1.4).addScaledVector(yo.der, yo.municion % 2 ? 3 : -3), yo.fwd, yo.vel + 60, ok ? b : null, true); if (ok) b.alerta = m; Audio80.misil(); if (ok && Math.random() < .5) radio('Tú', ['Misil fuera.', '¡Fox dos!', 'Ahí va.'][azar(3) | 0], 1.6);
}
function nuevoMisil(p, f, vel, obj, mio) { const m = { pos: p, fwd: f.clone(), vel, obj, mio, t: 9, m: crearMisil(), q: new THREE.Quaternion() }; escena.add(m.m); J.misiles.push(m); return m; }
function soltarBengalas() { if (yo.beng < 1 || yo.suelo) return; yo.beng--; yo.recB = 0; Audio80.bengala(); for (let i = 0; i < 10; i++) J.bengalas.push({ p: yo.pos.clone(), v: yo.fwd.clone().multiplyScalar(yo.vel * .55).addScaledVector(yo.der, (i % 2 ? 1 : -1) * azar(25, 75)).addScaledVector(yo.up, azar(-50, 5)), t: azar(2, 3.2), e: -i * .05 }); for (const m of J.misiles) if (!m.mio && m.obj === yo && m.pos.distanceTo(yo.pos) < 2600 && Math.random() < .9) { m.obj = null; m.enganado = true; } }
function calcularBlanco(dt) {
  if (!J.blanco || J.blanco.muerto) { J.blanco = null; yo.fijo = 0; siguienteBlanco(); } J.adel = null; const b = J.blanco; if (!b) { Audio80.aviso(misilEnemigo() ? 'misil' : null); return; }
  const d = b.pos.distanceTo(yo.pos), dir = V().subVectors(b.pos, yo.pos).normalize(), a = yo.fwd.angleTo(dir), en = a < .28 && d < 3800;
  yo.fijo = en ? Math.min(1, yo.fijo + dt / 1.5) : Math.max(0, yo.fijo - dt * 1.6); if (d < 1500) { const t = d / 1250, p = b.pos.clone().addScaledVector(b.fwd, b.vel * t).addScaledVector(yo.fwd, -yo.vel * t * 0); J.adel = { p: b.pos.clone().addScaledVector(b.fwd, b.vel * d / (1250 + yo.vel)), ang: 0 }; J.adel.ang = yo.fwd.angleTo(V().subVectors(J.adel.p, yo.pos)); }
  Audio80.aviso(misilEnemigo() ? 'misil' : yo.fijo >= 1 ? 'fijado' : en ? 'busca' : null);
}
const misilEnemigo = () => !yo.muerto && J.misiles.find(m => !m.mio && m.obj === yo);
const _p = V(), _s = V();
function toca(p, v, dt, c, r) { _s.copy(v).multiplyScalar(dt); const L = _s.lengthSq(), t = clamp(_p.subVectors(c, p).dot(_s) / L, 0, 1); return _p.copy(p).addScaledVector(_s, t).distanceTo(c) < r; }
const _bm = new THREE.Matrix4(), _bq = new THREE.Quaternion(), _uno = V(1, 1, 1);
function armas(dt) {
  let n = 0; J.balas = J.balas.filter(b => {
    b.t -= dt; if (b.t < 0) return false;
    if (b.mia) { for (const e of J.bandidos) if (!e.muerto && toca(b.p, b.v, dt, e.pos, 13)) { danar(e, e.as ? 6 : 11); Humo.emitir('chispa', e.pos, e.pos, e.fwd.x * e.vel * .6, e.fwd.y * e.vel * .6, e.fwd.z * e.vel * .6, 70, 26); J.acierto = .15; return false; } } else if (!yo.muerto && toca(b.p, b.v, dt, yo.pos, 5)) { herir(5, 'Derribado a cañonazos'); return false; }
    b.p.addScaledVector(b.v, dt); const h = altura(b.p.x, b.p.z); if (b.p.y < h) { b.p.y = Math.max(h, 0) + .5; Humo.emitir(h < 1 ? 'agua' : 'polvo', b.p, b.p, 0, 16, 0, 9, 14, .7, 1); return false; }
    if (n < 300) { _bq.setFromUnitVectors(EJE.z, _s.copy(b.v).normalize()); _bm.compose(b.p, _bq, _uno); balasM.setMatrixAt(n++, _bm); } return true;
  }); balasM.count = n; balasM.instanceMatrix.needsUpdate = true;
  J.misiles = J.misiles.filter(m => {
    m.t -= dt; const max = m.mio ? 720 : 390; m.vel = Math.min(max, m.vel + 420 * dt);
    if (m.obj && !m.obj.muerto) { const d = m.obj.pos.distanceTo(m.pos), tt = d / m.vel, q = m.obj.pos.clone().addScaledVector(m.obj.fwd, m.obj.vel * Math.min(tt, 1.6)).sub(m.pos).normalize(), an = m.fwd.angleTo(q);
      if (an > 1.75 && d > 80 && !m.mio) m.obj = null; else { let gi = m.mio ? 1.5 : 1.05; if (!m.mio && yo.tonel && d < 700) gi = .15; const e = V().crossVectors(m.fwd, q); if (e.lengthSq() > 1e-9) m.fwd.applyAxisAngle(e.normalize(), Math.min(an, gi * dt)).normalize(); }
      if (m.obj && toca(m.pos, V().copy(m.fwd).multiplyScalar(m.vel), dt, m.obj.pos, m.mio ? 18 : 10)) { Humo.explosion(m.pos, .7); if (m.mio) danar(m.obj, m.obj.as ? 50 : 100); else herir(38, 'Alcanzado por un misil'); Audio80.explosion(m.pos.distanceTo(cam.position)); m.fin = true; } } else if (m.enganado) m.fwd.y -= dt * .3;
    const a = m.pos.clone(); m.pos.addScaledVector(m.fwd, m.vel * dt); Humo.emitir('estela', a, m.pos, 0, 0, 0, 2.5, m.vel * dt / 1.1); Humo.emitir('chispa', a, m.pos, -m.fwd.x * 60, -m.fwd.y * 60, -m.fwd.z * 60, 14, 5, .6);
    if (m.pos.y < altura(m.pos.x, m.pos.z)) { Humo.explosion(m.pos, .8); m.fin = true; } m.m.position.copy(m.pos); orientar(m.q, m.fwd, 0); m.m.quaternion.copy(m.q);
    if (m.fin || m.t < 0) { escena.remove(m.m); return false; } return true;
  });
  J.bengalas = J.bengalas.filter(b => { b.e += dt; if (b.e < 0) { b.p.copy(yo.pos); return true; } b.t -= dt; b.v.y -= 14 * dt; b.v.multiplyScalar(Math.exp(-dt * .9)); b.p.addScaledVector(b.v, dt); Humo.emitir('bengala', b.p, b.p, b.v.x, b.v.y, b.v.z, 0, 1 / Humo.f); Humo.emitir('estela', b.p, b.p, b.v.x * .3, 2, b.v.z * .3, 3, 3, .6); Humo.emitir('chispa', b.p, b.p, b.v.x, b.v.y, b.v.z, 16, 2, .5); return b.t > 0; });
}

// ---------- enemigos ----------
function bandido(pos, f, as) { const o = crearBandido(as); escena.add(o); const b = { pos: pos.clone(), fwd: f.clone().normalize(), q: new THREE.Quaternion(), vel: 210, vida: 100, as, o, est: 'ataque', te: azar(3, 6), mis: azar(3, 9), raf: 0, giro: as ? .74 : azar(.42, .55), c: new Cinta(escena, 40, .5, 0xf6dccb), nombre: as ? 'NORDESTE' : 'BANDIDO', des: V(azar(-1, 1), azar(-.4, .6), azar(-1, 1)) }; J.bandidos.push(b); return b; }
function oleada(n, as) { const L = []; const f = V(yo.fwd.x, 0, yo.fwd.z).normalize(); let c = yo.pos.clone().addScaledVector(f, 4200); if (Math.max(Math.abs(c.x), Math.abs(c.z)) > 9000) c = V(clamp(-yo.pos.x * .2, -4000, 4000), 0, clamp(-yo.pos.z * .2, -4000, 4000)); const la = V(-f.z, 0, f.x); for (let i = 0; i < n; i++) { const p = c.clone().addScaledVector(la, (i - (n - 1) / 2) * 420).addScaledVector(f, Math.abs(i - (n - 1) / 2) * 200); p.y = Math.max(altura(p.x, p.z) + 450, yo.pos.y + azar(0, 300)); L.push(bandido(p, f.clone().negate().addScaledVector(la, azar(-.5, .5)), as && i === 0)); } J.blanco = L[0]; return L; }
function danar(b, d) { if (b.muerto) return; b.vida -= d; if (d < 50 && b.est !== 'evade') { b.est = 'evade'; b.te = azar(2, 3.5); } if (b.vida > 0) return; b.muerto = .01; b.cae = azar(1.2, 2.6); J.derribos++; J.puntos += b.as ? 3000 : 1000; Humo.explosion(b.pos, 1.1); Audio80.explosion(b.pos.distanceTo(cam.position)); J.sacude = Math.max(J.sacude, clamp(1 - b.pos.distanceTo(yo.pos) / 900, 0, .8)); aviso(b.as ? 'As derribado +3000' : 'Derribado +1000'); if (Math.random() < .6) radio('Cabarga', ['Blanco derribado. Buen disparo.', '¡Uno menos! Se ha visto desde Muriedas.', 'Impacto confirmado.', 'Eso ha sonado en todo el valle.'][azar(4) | 0], 3); }
function enemigos(dt) {
  J.bandidos = J.bandidos.filter(b => {
    if (b.muerto) { b.muerto += dt; b.fwd.y = lerp(b.fwd.y, -.7, dt * .8); b.fwd.normalize(); b.pos.addScaledVector(b.fwd, b.vel * dt); b.alabeo += dt * 5; orientar(b.q, b.fwd, b.alabeo); b.o.position.copy(b.pos); b.o.quaternion.copy(b.q); { const a = b.pos.clone().addScaledVector(b.fwd, -b.vel * dt); Humo.emitir('humo', a, b.pos, 0, 3, 0, 7, 12, .6); Humo.emitir('fuego', a, b.pos, b.fwd.x * b.vel * .5, b.fwd.y * b.vel * .5, b.fwd.z * b.vel * .5, 9, 14, .4); Humo.emitir('chispa', a, b.pos, 0, 0, 0, 30, 4, .7); } b.c.anadir(b.pos, 0, cam); if (b.muerto > b.cae || b.pos.y < altura(b.pos.x, b.pos.z) + 3) { Humo.explosion(b.pos, 1.6); Audio80.explosion(b.pos.distanceTo(cam.position)); escena.remove(b.o); b.c.quitar(); return false; } return true; }
    const h = V().subVectors(yo.pos, b.pos), d = h.length(); h.divideScalar(d); const cola = yo.fwd.dot(h) < -.8 && d < 1700 && b.fwd.dot(yo.fwd) > .2; b.te -= dt; b.mis -= dt; let dir, giro = b.giro, meta = 215;
    if (b.alerta && (b.alerta.fin || b.alerta.t < 0)) b.alerta = null; if (b.te < 0) { b.te = azar(3, 6); b.est = cola ? 'evade' : b.est === 'evade' || Math.random() < .75 ? 'ataque' : 'abre'; b.des.set(azar(-1, 1), azar(-.4, .6), azar(-1, 1)); } if (d < 260 && b.est === 'ataque') { b.est = 'abre'; b.te = azar(2, 4); }
    if (yo.muerto) b.est = 'abre';
    if (b.alerta || b.est === 'evade') { const l = V().crossVectors(b.fwd, EJE.y).normalize(); dir = b.fwd.clone().multiplyScalar(.5).addScaledVector(l, Math.sin(J.t * 1.1 + b.des.x * 9) > 0 ? 1 : -1).add(V(0, b.des.y * .7, 0)); meta = 245; giro *= 1.15; }
    else if (b.est === 'abre') { dir = b.des.clone().addScaledVector(h, -.6); meta = 250; } else { dir = V().subVectors(yo.pos.clone().addScaledVector(yo.fwd, yo.vel * d / (1250 + b.vel)), b.pos); meta = d > 1800 ? 290 : clamp(yo.vel + 15, 150, 270); }
    dir.normalize(); const ad = Math.max(altura(b.pos.x + b.fwd.x * 500, b.pos.z + b.fwd.z * 500), altura(b.pos.x + b.fwd.x * 1000, b.pos.z + b.fwd.z * 1000), altura(b.pos.x, b.pos.z)), hs = b.pos.y - ad; if (hs < 190) { dir.y = Math.max(dir.y, clamp((190 - hs) / 130, .1, 1.1)); giro = Math.max(giro, .9); dir.normalize(); } if (b.pos.y > 2600) dir.y = Math.min(dir.y, -.2); if (Math.max(Math.abs(b.pos.x), Math.abs(b.pos.z)) > 10200) dir.set(-b.pos.x, 0, -b.pos.z).normalize();
    for (const o of J.bandidos) if (o !== b && o.pos.distanceTo(b.pos) < 160) dir.addScaledVector(V().subVectors(b.pos, o.pos).normalize(), .8).normalize();
    guiar(b, dir, giro, dt); b.vel += (meta - b.vel) * dt * .6; b.pos.addScaledVector(b.fwd, b.vel * dt); b.pos.y = Math.max(b.pos.y, altura(b.pos.x, b.pos.z) + 25); b.o.position.copy(b.pos); b.o.quaternion.copy(b.q); b.c.anadir(b.pos, .22, cam);
    if (b.vida < 55) Humo.emitir('humo', b.pos, b.pos, 0, 3, 0, 4, 2, .3); const an = b.fwd.angleTo(h);
    if (!yo.muerto && b.est === 'ataque' && !b.alerta && J.t > 4) {
      if (b.mis < 0 && d > 900 && d < 3800 && an < .32 && !misilEnemigo()) { b.mis = azar(b.as ? 7 : 11, b.as ? 12 : 19); nuevoMisil(b.pos.clone().addScaledVector(b.fwd, 12), b.fwd, b.vel, yo, false); radio('Cabarga', '¡Misil! ¡Bengalas y vira!', 2.5); }
      if (d < 950 && an < .11) { b.raf -= dt; if (b.raf < 0) { b.raf = .13; const q = V().subVectors(yo.pos.clone().addScaledVector(yo.fwd, yo.vel * d / 1450), b.pos).normalize(), e = b.as ? .011 : .017; q.add(V(azar(-e, e), azar(-e, e), azar(-e, e))).normalize(); bala(b.pos.clone().addScaledVector(b.fwd, 11), q.multiplyScalar(1250 + b.vel), false); } }
    } if (d < 11 && !yo.muerto) { danar(b, 200); herir(70, 'Colisión en vuelo'); } if (d < 60 && !b.pasada) { b.pasada = 3; Audio80.pasada(); J.sacude = .5; } if (b.pasada) b.pasada = Math.max(0, b.pasada - dt); return true;
  });
}

// ---------- aros ----------
const RUTA = [[430500, 4809350, 190], [428491, 4808950, 170], [427034, 4806500, 170], [426400, 4804500, 210], [427852, 4802976, 170], [430058, 4805300, 150], [431693, 4806900, 130], [433400, 4805400, 120], [436920, 4803500, 130], [436900, 4808200, 110], [435000, 4810300, 110], [437300, 4812700, 90]];
function ponerAros() { quitarAros(); const L = RUTA.map(([e, n, h]) => { const p = UTM(e, n); p.y = altura(p.x, p.z) + h; return p; }); L.forEach((p, i) => { const a = L[i - 1] || UTM(432501, 4808995).setY(p.y), b = L[i + 1] || p, f = V().subVectors(b, a).setY(0).normalize(); const o = new THREE.Mesh(new THREE.TorusGeometry(80, 3.2, 10, 56), new THREE.MeshBasicMaterial({ color: 0xff7a24, transparent: true, opacity: .4 })); o.position.copy(p); o.lookAt(p.clone().add(f)); escena.add(capaFX(o)); aros.push({ p, f, o }); }); J.aro = 0; }
function quitarAros() { aros.forEach(a => escena.remove(a.o)); aros = []; }
function mirarAros() { const a = aros[J.aro]; if (!a) return false; aros.forEach((x, i) => { x.o.visible = i >= J.aro && i < J.aro + 3; const s = i === J.aro; x.o.material.opacity = s ? 1 : .35; x.o.material.color.setRGB(s ? 4.5 : 1, s ? 1.6 : .4, s ? .3 : .15); x.o.rotation.z += .01; }); const s = V().subVectors(yo.pos, a.p).dot(a.f), v = yo.pos.distanceTo(a.p); if (a.s !== undefined && Math.sign(s) !== Math.sign(a.s) && v < 90) { a.o.visible = false; J.aro++; J.puntos += 200; Audio80.anillo(); aviso('Aro ' + J.aro + ' de ' + aros.length); } else if (a.s < 0 && s >= 0 && v < 700) { a.o.visible = false; J.aro++; if (J.modo === 'crono') J.crono += 5; aviso(J.modo === 'crono' ? 'Aro perdido: +5 s' : 'Aro perdido'); } a.s = s; return J.aro >= aros.length; }

// ---------- misiones ----------
const T = (t, k) => TACTIL ? t : k;
const FASES = {
  despegue: { n: 'Despegue', o: () => yo.suelo ? (yo.vel < 75 ? `Mantén ${T('TURBO', 'Mayús')} para acelerar` : `¡Tira hacia arriba con ${T('la palanca ↓', '↓')}!`) : 'Asciende por encima de 150 m', ini() { enCabecera(); radio('Torre', 'Cormorán, pista 29 libre. Autorizado a despegar.', 6); }, fin: () => !yo.suelo && agl() > 150 },
  valle: { n: 'Vuelo rasante', o: () => `Cruza los aros: ${J.aro} de ${aros.length}`, ini() { ponerAros(); radio('Cabarga', 'Vuelta de reconocimiento por el valle. Bajo y rápido.', 5); }, volver() { ponerAros(); }, fin: mirarAros, sal: quitarAros },
  dos: { n: 'Interceptación', o: () => `Bandidos: ${J.bandidos.length}`, ini() { oleada(2); radio('Cabarga', 'Dos contactos sobre la bahía. Fija blanco y dispara.', 5); }, fin: () => !J.bandidos.length },
  tres: { n: 'Enjambre', o: () => `Bandidos: ${J.bandidos.length}`, ini() { oleada(4); radio('Cabarga', 'Vienen cuatro más. Guarda bengalas para los misiles.', 5); }, fin: () => !J.bandidos.length },
  as: { n: 'El Nordeste', o: () => `Bandidos: ${J.bandidos.length}`, ini() { oleada(3, true); radio('Nordeste', 'Este cielo es mío, Cormorán.', 5); }, fin: () => !J.bandidos.length },
  torre: { n: 'La pasada', o: () => 'Pasa rozando la torre de control a toda velocidad', ini() { radio('Torre', 'Cormorán, vuelva a la base. Y nada de pasadas, por favor.', 7); }, punto: () => Mundo.torre, fin() { const d = yo.pos.distanceTo(Mundo.torre); if (d < 130 && yo.vel > 180) { J.puntos += 2500; J.sacude = .8; Audio80.pasada(); radio('Torre', '¡Cormorán! ¡Me ha tirado el café!', 5); return true; } return false; } }
};
const CAMP = ['despegue', 'valle', 'dos', 'tres', 'as', 'torre'];
function fase(id) { J.fase = FASES[id]; J.faseId = id; J.fase.ini(); if (id !== 'despegue') cartel(J.fase.n, J.modo === 'combate' ? 'Oleada ' + J.ola : 'Fase ' + (J.nf + 1) + ' de ' + CAMP.length, 2.6); }
function limpiar() { J.bandidos.forEach(b => { escena.remove(b.o); b.c.quitar(); }); J.misiles.forEach(m => escena.remove(m.m)); J.bandidos = []; J.misiles = []; J.balas = []; J.bengalas = []; J.blanco = null; quitarAros(); }
const enVuelo = () => { const p = UTM(433600, 4809900); p.y = 620; colocar(p, V(-1, 0, .35), 230); };
function empezar(modo) {
  if (Calle.on) { Gente.limpia(); Calle.salir(); if (modo !== 'mundo') Luz.original(); } if (modo === 'mundo') return entraMundo(); document.body.dataset.quien = ''; $('barra').hidden = true; if ($('benc')) $('benc').hidden = true; limpiar(); Audio80.iniciar(); Audio80.ponMusica(op.musica); Object.assign(J, { modo, estado: 'juego', t: 0, crono: 0, puntos: 0, derribos: 0, vidas: 3, nf: 0, ola: 0, fase: null, espera: 0, dolor: 0, vista: 0, rasante: 0 }); $('menu').hidden = $('fin').hidden = $('pausa').hidden = true; $('juego').hidden = false; $('tactil').hidden = !TACTIL; document.body.classList.add('volando');
  if (modo === 'campana') fase('despegue'); if (modo === 'combate') { enVuelo(); siguienteOla(); }
  if (modo === 'crono') { const p = UTM(434000, 4809600); p.y = 260; colocar(p, V(-1, 0, .08), 220); J.fase = FASES.valle; ponerAros(); cartel('Contrarreloj', '12 aros por el valle de Camargo', 2.6); }
  if (modo === 'libre') { enCabecera(); J.fase = { n: 'Vuelo libre', o: () => yo.suelo && yo.vel < 75 ? `Mantén ${T('TURBO', 'Mayús')} para acelerar` : yo.suelo ? `¡Tira con ${T('la palanca ↓', '↓')}!` : '', fin: () => false }; J.vidas = 1e9; radio('Torre', 'Cormorán, el cielo es suyo. Disfrute de las vistas.', 6); } lienzo.focus?.();
}
async function entraMundo() {
  limpiar(); Audio80.iniciar(); Audio80.ponMusica(false); $('menu').hidden = $('fin').hidden = $('pausa').hidden = true; J.estado = 'entrando'; $('entrando').hidden = false; await new Promise(r => setTimeout(r, 30));
  Object.assign(J, { modo: 'mundo', t: 0, puntos: 0, derribos: 0, vidas: 1e9, dolor: 0, vista: 0, rasante: 0, nf: 0, fase: { n: '', o: () => '', fin: () => false }, faseId: '' }); await Calle.iniciar(); if (!Trafico.near) { await Luz.prepara(); await Trafico.cercanosModelos(escena); } Luz.fija = false; Luz.hora = 20.05; Clima.prox = 420; Luz.aplica(true); Encargos.crear(); Encargos.act = null; Calle.quien = 'pie'; Calle.fig.g.visible = true; for (let i = 0; i < 6; i++) { Calle.paso(.016); Calle.camara(.5); cam.updateMatrixWorld(); Mundo.reloj = 0; Mundo.actualizar(.016, cam); Objetos.actualizar(.016, Calle.P); } await Promise.race([Persona.listas(), new Promise(r => setTimeout(r, 6000))]); dibujar(0);
  $('entrando').hidden = true; $('juego').hidden = false; J.estado = 'juego'; document.body.classList.add('volando'); botonera(); lienzo.focus?.(); cartel('Camargo', 'Tus vehículos están aparcados en esta calle', 3.5);
  if (!guarda.leer('visto', false)) { guarda.poner('visto', true); setTimeout(() => radio('', TACTIL ? 'Palanca para moverte, arrastra para mirar. Toca SUBIR junto a un vehículo.' : 'WASD para moverte, Mayús corre, ratón para mirar. F sube a un vehículo, M abre el mapa, G tu personaje.', 9), 3600); }
}
function botonera() { // qué botones táctiles tocan ahora
  const mu = enMundo(), av = !mu || Calle.quien === 'avion'; $('tactil').hidden = !TACTIL; $('barra').hidden = !mu; document.body.dataset.quien = mu ? (Calle.quien === 'pie' ? 'pie' : Calle.quien === 'avion' ? 'avion' : 'veh') : ''; if (mu && Calle.quien !== 'avion') $('objetivo').textContent = ''; }
function siguienteOla() { J.ola++; const n = Math.min(1 + J.ola, 6); J.fase = { n: 'Combate', o: () => `Oleada ${J.ola}. Bandidos: ${J.bandidos.length}`, fin: () => !J.bandidos.length }; oleada(n, J.ola % 3 === 0); if (J.ola > 1) yo.vida = Math.min(100, yo.vida + 35); cartel('Oleada ' + J.ola, n + ' bandidos' + (J.ola % 3 === 0 ? ', con un as al frente' : ''), 2.4); }
function logica(dt) {
  if (yo.muerto) { yo.muerto += dt; if (yo.muerto > 3.2) { if (J.vidas <= 0) return terminar(false); if (enMundo()) { enCabecera(); yo.vel = 0; return; } J.misiles.forEach(m => { m.fin = true; }); if (J.faseId === 'despegue' && J.modo === 'campana' || J.modo === 'libre') enCabecera(); else if (aros.length) { const a = aros[Math.min(J.aro, aros.length - 1)], p = a.p.clone().addScaledVector(a.f, -1500); p.y = Math.max(altura(p.x, p.z), altura(p.x + a.f.x * 700, p.z + a.f.z * 700)) + 260; a.s = undefined; colocar(p, a.f, 200); } else enVuelo(); } return; }
  if (J.modo === 'crono' && J.aro < aros.length) J.crono += dt; if (J.espera > 0) { J.espera -= dt; if (J.espera <= 0) J.sig(); return; }
  if (J.fase && J.fase.fin()) { J.fase.sal?.(); if (J.modo === 'crono') return terminar(true); if (J.modo === 'combate') { J.espera = 2.5; J.sig = siguienteOla; return; } J.nf++; yo.vida = Math.min(100, yo.vida + 45); if (J.nf >= CAMP.length) { J.fase = null; J.espera = 3.5; J.sig = () => terminar(true); } else if (J.nf === 1) fase(CAMP[1]); else { J.espera = 2; J.sig = () => fase(CAMP[J.nf]); } }
}
const reloj = s => Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0').replace('.', ',');
function terminar(ok) {
  J.estado = 'fin'; Audio80.motor(false, 0); Audio80.aviso(null); const m = J.modo, k = 'rec.' + m, val = m === 'crono' ? J.crono : Math.round(J.puntos), ant = guarda.leer(k, null), rec = m === 'crono' ? ok && (ant === null || val < ant) : ant === null || val > ant; if (rec) guarda.poner(k, val);
  $('finT').textContent = ok ? (m === 'crono' ? 'Vuelta completada' : 'Misión cumplida') : 'Fin de la misión'; $('finP').textContent = m === 'crono' ? reloj(J.crono) : val.toLocaleString('es-ES') + ' puntos';
  $('finD').textContent = [m === 'crono' ? '' : J.derribos + (J.derribos === 1 ? ' derribo' : ' derribos'), rec ? 'Nuevo récord' : ant !== null ? 'Récord: ' + (m === 'crono' ? reloj(ant) : ant.toLocaleString('es-ES')) : ''].filter(Boolean).join('. ') + '.'; $('fin').hidden = false; $('juego').hidden = $('tactil').hidden = true; document.body.classList.remove('volando'); $('otra').focus();
}
function pausar(v) { if (v && J.estado === 'juego') { J.estado = 'pausa'; $('pausa').hidden = false; $('pmapa').hidden = !enMundo(); $('reini').hidden = enMundo(); $('seguir').textContent = aPieDeCalle() ? 'Seguir' : 'Seguir volando'; document.exitPointerLock?.(); if (Sonido.m) { Sonido.motor(null); Sonido.ambiente(0, V(), false); } Audio80.motor(false, 0); Audio80.aviso(null); $('seguir').focus(); } else if (!v && J.estado === 'pausa') { J.estado = 'juego'; $('pausa').hidden = true; document.activeElement?.blur(); } }
function alMenu() { if (Calle.on) { Gente.limpia(); Calle.salir(); Encargos.act = null; Ruta.borra(); Encargos.L.forEach(e => { e.m.visible = false; }); if (Encargos.mD) Encargos.mD.visible = false; Audio80.ponMusica(op.musica); Luz.original(); } limpiar(); J.modo = null; J.fase = null; J.estado = 'menu'; yo.muerto = 0; $('menu').hidden = false; $('fin').hidden = $('pausa').hidden = $('juego').hidden = $('tactil').hidden = true; document.body.classList.remove('volando'); prepararMenu(); records(); }
function records() { for (const m of ['campana', 'combate', 'crono']) { const r = guarda.leer('rec.' + m, null); $('r-' + m).textContent = r === null ? '' : 'Récord ' + (m === 'crono' ? reloj(r) : r.toLocaleString('es-ES')); } }

// ---------- mensajes ----------
let tr, tc, ta; function radio(q, t, s = 4) { $('radio').innerHTML = ''; if (q) { const b = document.createElement('b'); b.textContent = q; $('radio').append(b); } $('radio').append(t); $('radio').classList.add('ve'); clearTimeout(tr); tr = setTimeout(() => $('radio').classList.remove('ve'), s * 1000); }
function cartel(a, b, s) { $('cartel').innerHTML = ''; const h = document.createElement('strong'), p = document.createElement('span'); h.textContent = a; p.textContent = b; $('cartel').append(h, p); $('cartel').classList.add('ve'); clearTimeout(tc); tc = setTimeout(() => $('cartel').classList.remove('ve'), s * 1000); }
function aviso(t) { $('aviso').textContent = t; $('aviso').classList.add('ve'); clearTimeout(ta); ta = setTimeout(() => $('aviso').classList.remove('ve'), 1500); }

// ---------- cámara ----------
const camPos = V(), camUp = V(0, 1), camMira = V(); let fov = 62;
function camara(dt) {
  if (J.estado === 'menu' || J.estado === 'carga') { const a = J.t * .10 + 2.75, r = ANCHO < 700 ? 52 : 25; cam.position.copy(yo.pos).add(V(Math.sin(a) * r, 4.5 + Math.sin(J.t * .17) * 3.5, Math.cos(a) * r)); cam.up.set(0, 1, 0); cam.fov = 50; cam.lookAt(yo.pos); if (ANCHO >= 700) { cam.translateX(-8); } else cam.translateY(-9); cam.updateProjectionMatrix(); return; }
  if (yo.muerto) { cam.up.set(0, 1, 0); camPos.y = Math.max(camPos.y + 12 * dt, altura(camPos.x, camPos.z) + 20); cam.position.copy(camPos); cam.lookAt(yo.pos); }
  else if (J.vista === 1) { yo.obj.visible = false; cam.position.copy(yo.pos).addScaledVector(yo.up, 1.3).addScaledVector(yo.fwd, 5); cam.quaternion.copy(yo.q); camPos.copy(yo.pos).addScaledVector(yo.fwd, -24); }
  else { yo.obj.visible = true; const at = yo.suelo ? 21 : 23 + (yo.vel - 200) * .022, q = yo.pos.clone().addScaledVector(yo.fwd, -at).addScaledVector(yo.up, 3.2).add(V(0, 2.4, 0)); camUp.lerp(yo.up.clone().multiplyScalar(.75).add(V(0, .4, 0)), 1 - Math.exp(-dt * 5)).normalize(); const rel = camPos.clone().addScaledVector(yo.fwd, yo.vel * dt); camPos.copy(rel).lerp(q, 1 - Math.exp(-dt * 7)); camPos.y = Math.max(camPos.y, altura(camPos.x, camPos.z) + 3); cam.position.copy(camPos); cam.up.copy(camUp); camMira.copy(yo.pos).addScaledVector(yo.fwd, 60).addScaledVector(yo.up, 3); cam.lookAt(camMira); }
  const meta = 60 + clamp((yo.vel - 200) / 200, -.3, 1) * 20 + (ANCHO < ALTO ? 14 : 0); fov = lerp(fov, meta, 1 - Math.exp(-dt * 3)); cam.fov = fov; cam.updateProjectionMatrix();
  J.sacude = Math.max(0, J.sacude - dt * 1.7); const s = J.sacude * .02 + (yo.g > 6 ? .0012 : 0) + (ent.turbo && !yo.muerto ? .0011 : 0) + (J.rasante ? .001 : 0); if (s) { cam.rotateX(azar(-s, s)); cam.rotateY(azar(-s, s)); cam.rotateZ(azar(-s, s)); }
}
let wp = 0; const CIRC = [[430500, 4808200], [428000, 4806500], [430500, 4804800], [434000, 4805600], [436800, 4808000], [436000, 4811500], [433200, 4811800], [431200, 4810200]].map(([e, n]) => { const p = UTM(e, n); p.y = altura(p.x, p.z) + 330; return p; });
function prepararMenu() { const p = UTM(434600, 4808300); p.y = 380; colocar(p, V(-1, 0, .05), 170); wp = 0; yo.alabeo = 0; J.t = 0; }

// ---------- bucle ----------
const dibujar = dt => Post.pintar(escena, cam, dt, aPieDeCalle() ? (Calle.veh ? cam.position.distanceTo(_v5.set(Calle.veh.x, Calle.veh.y, Calle.veh.z)) + 3 : 6) : J.vista === 1 && J.estado === 'juego' || yo.muerto ? 3 : cam.position.distanceTo(yo.pos) + 12);
let ant = 0, media = 16, cuenta = 0;
function paso(dt, ult = true, dtc = dt) {
  J.t += dt; const jugando = J.estado === 'juego';
  if (aPieDeCalle()) { yo.obj.position.copy(yo.pos); yo.obj.quaternion.copy(yo.q); yo.obj.visible = true; yo.obj.postura(0, false, true, dt); for (const [f] of yo.obj.fuego) f.scale.z = .001; Calle.paso(dt); Ruta.actualizar(dt); Encargos.actualizar(dt); Gente.actualizar(dt, Calle.P); const O = Trafico.obst; O.length = 0; const P = Calle.P, v = Calle.veh; O.push(v ? { x: v.x, z: v.z, r: v.an / 2, l: v.lar / 2, vx: Math.sin(v.rum) * v.u, vz: Math.cos(v.rum) * v.u, yo: 1 } : { x: P.x, z: P.z, r: .4, l: .3, vx: 0, vz: 0, yo: 1 }); for (const m of Calle.mios) if (m !== v) O.push({ x: m.x, z: m.z, r: m.an / 2, l: m.lar / 2, vx: 0, vz: 0 }); Gente.obstaculos(O); Objetos.actualizar(dt, P); Calle.camara(dt); cam.updateMatrixWorld(); yo.obj.updateMatrixWorld(true); Sonido.ambiente(dt, P, true); sombra.visible = false; if (ult) { Mundo.actualizar(dtc, cam); Humo.simular(dtc); } return; }
  if (jugando) { leerEntrada(); if (!yo.muerto) volar(dt); enemigos(dt); if (!yo.muerto) calcularBlanco(dt); armas(dt); logica(dt); }
  else if (J.estado === 'menu') { const d = CIRC[wp].clone().sub(yo.pos); if (d.length() < 700) wp = (wp + 1) % CIRC.length; guiar(yo, d.normalize(), .22, dt); ejes(); yo.pos.addScaledVector(yo.fwd, 170 * dt); yo.pos.y = Math.max(yo.pos.y, altura(yo.pos.x, yo.pos.z) + 90); yo.vel = 170; }
  yo.obj.position.copy(yo.pos); yo.obj.quaternion.copy(yo.q); yo.obj.postura(yo.vel, jugando ? ent.turbo : true, yo.suelo || (jugando && yo.vel < 130 && agl() < 140), dt); if (yo.suelo && yo.vel < 1) for (const [f] of yo.obj.fuego) f.scale.z = .15;
  camara(dt); cam.updateMatrixWorld(); yo.obj.updateMatrixWorld(true);
  if (!yo.muerto) cintas.forEach((c, i) => c.anadir(yo.obj.puntas[i].getWorldPosition(V()), jugando ? clamp((yo.g - 3) / 4, 0, .6) : .25, cam));
  const h = agl(); sombra.visible = !yo.muerto && h < 260 && !yo.suelo || yo.suelo; if (sombra.visible) { sombra.position.set(yo.pos.x, Math.max(.3, altura(yo.pos.x, yo.pos.z)) + .5, yo.pos.z); sombra.rotation.set(0, Math.atan2(-yo.fwd.x, -yo.fwd.z), 0); sombra.children[0].material.opacity = .5 * (1 - h / 260); }
  if (jugando) { Audio80.motor(!yo.muerto, yo.vel, ent.turbo); J.dolor = Math.max(0, J.dolor - dt * 1.4); }
  if (ult) { Mundo.actualizar(dtc, cam); Humo.simular(dtc); }
}
let holgura = 0, subidas = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); const real = Math.min(100, t - ant); ant = t; const dt = real / 1000; if (J.estado === 'carga' || J.estado === 'entrando' || J.estado === 'mapa') return;
  if (J.estado === 'panel') Creador.cuadro(dt); else if (J.estado !== 'pausa' && J.estado !== 'fin') { const n = Math.max(1, Math.ceil(dt / .034)); for (let i = 0; i < n; i++) paso(dt / n, i === n - 1, dt); }
  dibujar(J.estado === 'pausa' || J.estado === 'fin' ? 0 : dt); if (!$('juego').hidden && J.estado !== 'panel') HUD.pintar(dt);
  media = lerp(media, real, .05); // calidad adaptable: baja resolución, luego nubes; y la recupera si sobra tiempo varias veces seguidas
  if (++cuenta > 50) { cuenta = 0; const min = .55; if (media > 22) { holgura = -4; if (escala > ESC0 * .8) escala = Math.max(min, escala * .88); else if (Post.alta && Post.fn < 4) Post.fn = 4; else if (escala > min) escala = Math.max(min, escala * .88); else return; medir(); } else if (media < 17.5 && ++holgura > 5 && subidas < 3 && escala < ESC0) { holgura = 0; subidas++; escala = Math.min(ESC0, escala * 1.1); medir(); } }
}

// ---------- arranque ----------
function cargarTex(u) { return new Promise((ok, mal) => new THREE.TextureLoader().load(u, ok, undefined, () => mal(new Error('No se pudo cargar ' + u)))); }
async function arrancar() {
  let pasoC = 0; const est = t => { $('menu').querySelector('[data-modo=mundo] span').textContent = t; $('menu').style.setProperty('--p', 8 + 24 * pasoC++ + '%'); }; est('Cargando el satélite');
  const [sat, mas, mat, rel, hoj, cor, corM, lej] = await Promise.all(['satelite.jpg', 'mascara.png', 'materiales.jpg', 'relieves.jpg', 'hojas.png', 'reinosa.jpg', 'reinosa_m.png', 'lejos.jpg'].map(cargarTex)); est('Preparando el personaje'); await Persona.preparar(); est('Preparando materiales'); await new Promise(r => setTimeout(r, 20)); PBR.cargar(mat.image, rel.image, hoj, op.calidad === 'alta'); Mundo.imgs = { sat: sat.image, lej: lej.image, cor: cor.image }; sat.colorSpace = lej.colorSpace = THREE.SRGBColorSpace; for (const t of [sat, mas, lej]) { t.flipY = false; t.anisotropy = Math.min(8, render.capabilities.getMaxAnisotropy()); }
  est('Levantando 61.690 edificios'); await new Promise(r => setTimeout(r, 40));
  Mundo.crear(escena, { sat, mas, cor, corM, lej }, op.calidad, render); Post.crear(render, op.calidad); Humo.crear(escena, render, op.calidad); yo.obj = crearCaza(); escena.add(yo.obj); cintas = [new Cinta(escena), new Cinta(escena)];
  balasM = new THREE.InstancedMesh(new THREE.BoxGeometry(.28, .28, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 4.4, 1.3), fog: false }), 300); balasM.frustumCulled = false; balasM.count = 0; escena.add(capaFX(balasM));
  sombra = new THREE.Group(); const so = new THREE.Mesh(new THREE.PlaneGeometry(17, 21), new THREE.MeshBasicMaterial({ map: texSuave(), color: 0, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); so.rotation.x = -Math.PI / 2; sombra.add(so); escena.add(sombra);
  prepararMenu(); records(); medir(); addEventListener('resize', medir); J.estado = 'menu'; $('menu').classList.remove('carga'); $('menu').querySelector('[data-modo=mundo] span').textContent = 'A pie, en coche, en moto o en caza, hasta Reinosa'; document.querySelectorAll('[data-modo]').forEach(b => { b.disabled = false; });
}
document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { b.blur(); empezar(b.dataset.modo); }));
{ // ventana de controles, ajustes y créditos, y flechas para moverse por los menús
  const D = $('ayuda'), P = ['controles', 'ajustes', 'creditos'], ver = (n, foco) => { for (const p of P) { const t = $('t-' + p), on = p === n; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('p-' + p).hidden = !on; if (on && foco) t.focus(); } };
  document.documentElement.classList.toggle('tac', TACTIL); document.querySelectorAll('[data-ay]').forEach(b => { b.onclick = () => { ver(b.dataset.ay); D.showModal(); $('t-' + b.dataset.ay).focus(); }; }); $('acerrar').onclick = () => D.close(); D.onclick = e => { if (e.target === D) D.close(); };
  for (const p of P) $('t-' + p).onclick = () => ver(p); D.addEventListener('keydown', e => { e.stopPropagation(); const i = P.findIndex(p => $('t-' + p) === document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i >= 0 && d) ver(P[(i + d + 3) % 3], true); });
  addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key], m = !$('pausa').hidden ? $('pausa') : !$('fin').hidden ? $('fin') : !$('menu').hidden ? $('menu') : null; if (!d || !m || D.open) return; const L = [...m.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent), i = L.indexOf(document.activeElement); if (!L.length) return; e.preventDefault(); L[i < 0 ? 0 : (i + d + L.length) % L.length].focus(); });
}
$('pmapa').onclick = () => { pausar(false); accion('mapa'); }; $('seguir').onclick = () => { Audio80.iniciar(); pausar(false); }; $('reini').onclick = $('otra').onclick = () => empezar(J.modo); $('salir').onclick = $('menu2').onclick = alMenu; $('bpausa').onclick = () => pausar(true);
for (const k of ['asistido', 'invertir', 'musica', 'desenfoque']) { const c = $('o-' + k); c.checked = op[k]; c.onchange = () => { op[k] = c.checked; guarda.poner('op', op); if (k === 'musica') Audio80.ponMusica(op.musica); if (k === 'desenfoque') Post.medir(); }; }
$('o-calidad').value = op.calidad; $('o-calidad').onchange = e => { op.calidad = e.target.value; op.desenfoque = op.calidad === 'alta'; guarda.poner('op', op); location.reload(); };
{ // táctil
  const z = $('palanca'), pomo = $('pomo'); const mover = e => { const r = z.getBoundingClientRect(), R = r.width * .36; let x = (e.clientX - r.left - r.width / 2) / R, y = (e.clientY - r.top - r.height / 2) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } pal.x = x * Math.abs(x) ** .4; pal.y = y * Math.abs(y) ** .4; pomo.style.transform = `translate(${x * R}px,${y * R}px)`; };
  z.addEventListener('pointerdown', e => { pal.id = e.pointerId; z.setPointerCapture(e.pointerId); mover(e); }); z.addEventListener('pointermove', e => { if (e.pointerId === pal.id) mover(e); }); const sol = e => { if (e.pointerId === pal.id) { pal.id = null; pal.x = pal.y = 0; pomo.style.transform = ''; } }; z.addEventListener('pointerup', sol); z.addEventListener('pointercancel', sol);
  document.querySelectorAll('[data-b]').forEach(b => { const k = b.dataset.b, on = v => e => { e.preventDefault(); bot[k] = v; b.classList.toggle('on', v); }; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); on(true)(e); }); b.addEventListener('pointerup', on(false)); b.addEventListener('pointercancel', on(false)); });
  document.querySelectorAll('[data-a]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); accion(b.dataset.a); })); addEventListener('contextmenu', e => { if (J.estado === 'juego') e.preventDefault(); });
}
{ // cámara de calle con ratón, dedo o puntero capturado
  let id = null, px = 0, py = 0; const vale = () => J.estado === 'juego' && aPieDeCalle(); lienzo.addEventListener('pointerdown', e => { if (!vale()) return; id = e.pointerId; px = e.clientX; py = e.clientY; if (e.pointerType === 'mouse') { if (document.pointerLockElement !== lienzo) try { lienzo.requestPointerLock?.()?.catch?.(() => { }); } catch { } } else lienzo.setPointerCapture(e.pointerId); });
  addEventListener('pointermove', e => { if (!vale()) return; if (document.pointerLockElement === lienzo) return Calle.gira(-e.movementX, e.movementY); if (e.pointerId !== id) return; const k = e.pointerType === 'mouse' ? 1 : 1.5; Calle.gira(-(e.clientX - px) * k, (e.clientY - py) * k); px = e.clientX; py = e.clientY; }); const f = e => { if (e.pointerId === id) id = null; }; addEventListener('pointerup', f); addEventListener('pointercancel', f);
  let te = false; document.addEventListener('pointerlockchange', () => { const a = document.pointerLockElement === lienzo; if (te && !a && vale() && !document.hidden && !tec.KeyF) pausar(true); te = a; }); Mapa.enlaza(); Creador.enlaza(); $('benc').onclick = () => { $('benc').blur(); Encargos.empieza(); }; $('bmapa').onclick = () => { $('bmapa').blur(); accion('mapa'); }; $('bper').onclick = () => { $('bper').blur(); Creador.abrir(true); };
}
arrancar().catch(e => { console.error(e); $('carga').textContent = 'No se ha podido cargar el juego. Recarga la página.'; }); requestAnimationFrame(cuadro);
