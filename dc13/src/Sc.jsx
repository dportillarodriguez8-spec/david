import React from 'react';
import {useCurrentFrame, AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Shot, Shots, Cctv, CamGrid, Title, Chapter, News, Paper, Dossier, Lower, Print, Polaroid, Note, Fiction, Flash, Black, Rain} from './Doc';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const RED = '#E5262B';
const st = (k, i) => Math.round(TL.sentences[TL.scenes[k].sentences[i]].start * 30) - H.sStart(k);

// 0. Gancho
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const c = ev(k, 'cara0'); return (<>
  <Shots f={f} L={L} list={[['a04', 'in'], ['a16', 'snap']]} cuts={[0, ev(k, 'seguro0') + 8]} />
  <Rain op={0.45} />
  <Flash at={c} len={6} />
  <Title text="¿Quién era?" at={c + 2} y={300} size={110} color="#fff" />
  <Fiction at={0} />
</>); };

// 1. Zúrich · Banque Steinhaus
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const s2 = st(k, 1); return (<>
  <Shots f={f} L={L} list={[['a01', 'out'], ['a02', 'up'], ['a02', 'in']]} cuts={[0, ev(k, 'stein1') - 4, s2 + 30]} />
  <Rain op={0.4} />
  <Title text="El hombre que robó el banco más seguro del mundo" at={0} until={ev(k, 'stein1') - 6} y={250} size={84} />
  <Title text="Zúrich, Suiza" at={ev(k, 'stein1') - 4} until={s2 - 2} y={300} size={58} tw />
  <Title text="Banque Steinhaus" at={s2} y={260} size={92} sub="BANCO PRIVADO · FUNDADO EN 1868" serif weight={700} ls={2} />
  <Fiction at={0} />
</>); };

// 2. Cámara acorazada · 140 años sin entrar
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const s2 = st(k, 1); return (<>
  <Shots f={f} L={L} list={[['a17', 'in'], ['a17', 'snap'], ['a06', 'left']]} cuts={[0, ev(k, 'veinte3') - 4, s2]} />
  <Title text="20 toneladas" at={ev(k, 'veinte3') - 2} until={s2 - 2} y={300} size={120} sub="PUERTA DE LA CÁMARA ACORAZADA" />
  <Title text="140 años" at={s2 + 4} y={260} size={120} />
  <Title text="0 robos" at={ev(k, 'nadie4')} y={400} size={120} color={RED} />
</>); };

// 3. La noche del 14 de noviembre
export const C3 = () => { const k = 3; const f = useCurrentFrame(); return (<>
  <Shot img="a16" f={f} d={75} move="in" />
  <Black op={0.55} />
  <Rain op={0.6} />
  <Chapter n={2} text="LA NOCHE" at={0} dur={70} />
  <Title text="14 · noviembre · 2008" at={ev(k, 'nov5') - 4} y={720} size={64} tw />
</>); };

// 4. Cámara de la calle: el hombre del sombrero
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const s2 = st(k, 1); return (<>
  {f < s2 - 6
    ? <Cctv img="a04" f={f} cam="CAM 07" where="CALLE" t0={[2, 9, 12]} />
    : <Cctv img="a05" f={f - s2 + 6} cam="CAM 07" where="ZOOM x4" t0={[2, 9, 18]} move="snap" box={{at: 0, x: 120, y: 420, w: 640, h: 700, label: 'ROSTRO NO IDENTIFICABLE'}} />}
  <Flash at={s2 - 6} len={5} />
</>); };

// 5. Todas las cámaras en negro durante 4 minutos
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const n = ev(k, 'negro8'); return (<>
  <CamGrid f={f} imgs={['a06', 'a03', 'a02', 'a04']} off={n - 6} />
  <Title text="4 minutos" at={ev(k, 'cuatro8')} y={1480} size={110} color={RED} />
</>); };

// 6. El pasillo vacío
export const C6 = () => { const k = 6; const f = useCurrentFrame(); return (<>
  <Cctv img="a06" f={f} cam="CAM 03" where="PASILLO" t0={[2, 21, 3]} move="in" />
  <Title text="Vacío" at={ev(k, 'vacio9') - 2} y={300} size={120} />
</>); };

// 7. Por la mañana: la cámara acorazada, intacta
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shots f={f} L={L} list={[['a17', 'right', 'cold'], ['a03', 'in', 'cold']]} />
  <Title text="08:00" at={0} y={260} size={64} tw />
  <Title text="Intacta" at={ev(k, 'intacta10') - 2} y={380} size={120} color="#7FFFB0" />
</>); };

// 8. 180 millones de francos
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const c = ev(k, 'ciento11'); const v = Math.round(180000000 * Math.min(1, Math.max(0, (f - c + 4) / 24)) ** 0.5); return (<>
  <Shot img="a17" f={f} d={100} move="in" grade="night" />
  <Black op={0.7} />
  <Flash at={c} len={6} color={RED} />
  {f >= c - 4 && <Title text={`${v.toLocaleString('es-ES')} CHF`} at={c - 4} y={700} size={104} color="#fff" sub="DESAPARECIDOS" />}
</>); };

// 9. Una rosa blanca
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a07" f={f} d={L} move="in" />
  <Title text="Una rosa blanca" at={ev(k, 'rosa12') + 2} y={280} size={96} serif weight={700} ls={1} />
</>); };

// 10. La noticia da la vuelta al mundo
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a15" f={f} d={L} move="left" />
  <News at={ev(k, 'noticia13') - 4} headline="ROBO HISTÓRICO EN UN BANCO PRIVADO DE ZÚRICH" sub="La policía no confirma la identidad del sospechoso · Desaparecen 180 millones de francos · No hay detenidos" />
  <Paper at={Math.round(L * 0.55)} headline="El robo imposible" img="a02" y={260} />
</>); };

// 11. Investigación internacional
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a08" f={f} d={L} move="in" />
  <Rain op={0.4} />
  <Chapter n={3} text="LA INVESTIGACIÓN" at={0} dur={L} />
  <Title text="Búsqueda internacional" at={ev(k, 'inter14') - 6} y={1460} size={70} color="#fff" />
</>); };

// 12. Testimonio del vigilante
export const C12 = () => { const k = 12; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a10" f={f} d={L} move="in" />
  <Lower at={ev(k, 'vig15') - 6} name="VIGILANTE NOCTURNO" role="TESTIMONIO RECREADO · BANQUE STEINHAUS" y={1440} />
  <Title text="«Conocía el edificio mejor que nosotros»" at={ev(k, 'conociera15') - 4} y={300} size={70} serif weight={700} ls={0} />
</>); };

// 13. Teorías
export const C13 = () => { const k = 13; const f = useCurrentFrame(); const L = H.sLen(k); const card = (t, at, x, y, r) => f >= at && <div key={t} style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg) scale(${Math.min(1, 0.6 + (f - at) / 8)})`, background: '#F2EBD9', padding: '18px 28px', boxShadow: '0 20px 50px rgba(0,0,0,0.8)', fontFamily: 'Inter', fontWeight: 900, fontSize: 64, color: '#1A1A1A', zIndex: 40}}>{t}<div style={{position: 'absolute', top: -16, left: '45%', width: 28, height: 28, borderRadius: 14, background: RED}} /></div>; return (<>
  <Shot img="a09" f={f} d={L} move="in" />
  <Black op={0.35} />
  {card('¿EMPLEADO?', ev(k, 'emp16') - 2, 110, 320, -6)}
  {card('¿BANDA?', ev(k, 'banda16') - 2, 520, 560, 5)}
  {card('¿FANTASMA?', ev(k, 'fant16') - 2, 200, 820, -3)}
</>); };

// 14. Huella sin coincidencias
export const C14 = () => { const k = 14; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #0B2236 0%, #02070D 75%)'}} />
  <Print at={0} fail={ev(k, 'nadie17') - 4} y={260} />
  <Title text="Ningún país" at={ev(k, 'nadie17') + 16} y={1460} size={80} color="#fff" />
</>); };

// 15. Último rastro: estación de tren
export const C15 = () => { const k = 15; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a12" f={f} d={L} move="in" grade="cold" />
  <Chapter n={4} text="LA DESAPARICIÓN" at={0} dur={56} />
  <Title text="Último rastro · 06:00" at={60} y={260} size={60} tw />
  {f > ev(k, 'estacion18') && <div style={{position: 'absolute', left: 515, top: 760, width: 50, height: 50, borderRadius: 25, border: `6px solid ${RED}`, transform: `scale(${1 + ((f % 30) / 30) * 0.8})`, opacity: 1 - (f % 30) / 30, zIndex: 30}} />}
</>); };

// 16. Después… nada
export const C16 = () => { const k = 16; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shots f={f} L={L} list={[['a16', 'in'], ['a09', 'out']]} cuts={[0, 70]} />
  <Black op={f > 70 ? 0.4 : 0} />
  <Title text="Nada" at={ev(k, 'nada19') - 2} until={68} y={300} size={130} />
  <Dossier at={72} y={300} rows={[['NOMBRE:', '█'], ['NACIONALIDAD:', 'DESCONOCIDA', true], ['FOTOGRAFÍA:', 'NINGUNA', true], ['HUELLA:', 'SIN COINCIDENCIAS', true], ['DINERO:', 'NO RECUPERADO', true]]} />
</>); };

// 17. Caso archivado
export const C17 = () => { const k = 17; const f = useCurrentFrame(); return (<>
  <Shot img="a09" f={f} d={96} move="in" />
  <Black op={0.45} />
  <Dossier at={-30} y={300} rows={[['NOMBRE:', '█'], ['NACIONALIDAD:', 'DESCONOCIDA', true], ['FOTOGRAFÍA:', 'NINGUNA', true], ['HUELLA:', 'SIN COINCIDENCIAS', true], ['DINERO:', 'NO RECUPERADO', true]]} stamp="ARCHIVADO" stampAt={ev(k, 'archivo20') - 2} />
</>); };

// 18. Un sobre sin remitente
export const C18 = () => { const k = 18; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a13" f={f} d={L} move="in" grade="warm" />
  <Chapter n={5} text="EL SOBRE" at={0} dur={40} />
  <Title text="15 años después" at={42} y={260} size={72} tw />
</>); };

// 19. Otra rosa… y una fotografía
export const C19 = () => { const k = 19; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a13" f={f + 91} d={L + 91} move="in" grade="warm" />
  <Black op={f > ev(k, 'foto22') ? 0.5 : 0} />
  <Polaroid at={ev(k, 'foto22') - 2} img="a14" y={240} />
</>); };

// 20. Un joven vigilante
export const C20 = () => { const k = 20; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a14" f={f} d={L} move="in" grade="warm" />
  <AbsoluteFill style={{background: 'rgba(60,40,10,0.18)'}} />
  <Title text="Zúrich, 1984" at={8} y={260} size={60} serif weight={700} ls={1} />
</>); };

// 21. El mismo vigilante
export const C21 = () => { const k = 21; const f = useCurrentFrame(); const m = ev(k, 'mismo24'); return (<>
  <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 960, overflow: 'hidden'}}><Shot img="a14" f={f} d={90} move="in" grade="warm" /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 960, height: 960, overflow: 'hidden'}}><Shot img="a10" f={f} d={90} move="in" /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 952, height: 16, background: RED, zIndex: 5}} />
  </AbsoluteFill>
  <Flash at={m} len={8} color={RED} />
  <Title text="1984" at={0} y={80} size={56} tw />
  <Title text="2008" at={0} y={1050} size={56} tw />
  <Title text="El mismo hombre" at={m} y={860} size={100} color="#fff" />
</>); };

// 22. Lo que estaba escrito detrás
export const C22 = () => { const k = 22; const f = useCurrentFrame(); return (<>
  <Shot img="a13" f={f} d={132} move="in" grade="warm" />
  <Black op={0.55} />
  <Note at={0} text="«Solo recuperé lo que le quitaron a mi abuelo.»" y={330} />
</>); };

// 23. ¿Ladrón o…?
export const C23 = () => { const k = 23; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a04" f={f} d={L} move="out" />
  <Rain op={0.5} />
  <Title text="¿Ladrón…" at={0} y={260} size={110} />
  <Title text="o justiciero?" at={ev(k, 'deuda26') - 12} y={400} size={110} color={RED} />
</>); };

// 24. ¿Quién era realmente? + comentarios
export const C24 = () => { const k = 24; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Shot img="a16" f={f} d={L} move="in" />
  <Rain op={0.4} />
  <Title text="¿Quién era realmente?" at={4} y={260} size={100} />
  <Title text="💬 Tu teoría en comentarios" at={ev(k, 'coment27') - 6} y={1440} size={66} color="#FFD43B" />
  <Fiction at={0} />
</>); };
