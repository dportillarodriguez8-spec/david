import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {C, TL, fr, word, ease, sp} from './lib';
import {Shot, FilmLook} from './Shot';
import {StepBadge, Sticker, Callout, Checklist, GlitchTitle, Flash} from './Overlays';
import {Subtitles} from './Subtitles';

// imagen usada en cada plano (algunos planos reutilizan imagen con otro encuadre/efecto)
const IMG = {collapse: 'caution', trap: 'exit', outro: 'calm'};
const TINT = {collapse: 'rgba(255,60,40,0.35)', trap: 'rgba(255,0,0,0.45)', outro: 'rgba(40,60,120,0.35)'};
const STEPS = ['ELIGE BIEN EL LUGAR', 'DISEÑO PROFESIONAL', 'PREPARA EL INTERIOR', 'PROVISIONES', 'SALIDA Y COMUNICACIÓN'];

const shotIdx = (name) => TL.shots.findIndex((s) => s.img === name);
const loc = (name, sec) => fr(sec) - fr(TL.shots[shotIdx(name)].start);

const ShotOverlay = ({name}) => {
  const ev = TL.ev;
  switch (name) {
    case 'zombies':
      return <>
        <GlitchTitle at={0} text="APOCALIPSIS ZOMBI" y={250} size={150} color={C.red} />
        <Sticker at={-20} x={60} y={70} text="CONTENIDO EDUCATIVO Y DE ENTRETENIMIENTO" size={30} rot={0} bg={C.black} color={C.white} />
      </>;
    case 'calm':
      return <GlitchTitle at={6} text={'TU BÚNKER\nEN EL JARDÍN'.split('\n').map((l, i) => <div key={i}>{l}</div>)} y={240} size={140} color={C.black} bg={C.yellow} />;
    case 'neighbor':
      return <Sticker at={loc('neighbor', ev.vecino) - 2} x={150} y={330} w={780} text="SPOILER: NO TE VA A SALVAR" rot={-5} bg={C.red} color={C.white} size={72} />;
    case 'survey':
      return <StepBadge n={1} title={STEPS[0]} />;
    case 'caution':
      return <Sticker at={14} x={120} y={330} w={840} text="SIN PLAN = MALA IDEA" rot={4} bg={C.yellow} size={74} />;
    case 'collapse':
      return <Sticker at={loc('collapse', ev.divertidos) - 6} x={110} y={330} w={860} text="0/10. NO LO RECOMIENDO" rot={-4} bg={C.white} size={74} />;
    case 'architect':
      return <StepBadge n={2} title={STEPS[1]} />;
    case 'cutaway':
      return <>
        <Sticker at={0} x={70} y={240} text="DISEÑO CONCEPTUAL" rot={-3} bg={C.cyan} size={50} />
        <Callout at={loc('cutaway', word(2, 'estructura'))} tx={540} ty={760} x={540} y={430} text="ESTRUCTURA RESISTENTE" />
        <Callout at={loc('cutaway', word(2, 'protección'))} tx={300} ty={900} x={330} y={1010} text="PROTECCIÓN FRENTE AL AGUA" />
        <Callout at={loc('cutaway', word(2, 'ventilación'))} tx={800} ty={620} x={720} y={560} text="VENTILACIÓN" />
      </>;
    case 'pool':
      return <Sticker at={loc('pool', ev.piscina)} x={110} y={330} w={860} text="MODO PISCINA: DESACTIVADO" rot={-4} bg={C.cyan} size={70} />;
    case 'interior': {
      const items = [['cama', 'CAMA'], ['iluminación', 'ILUMINACIÓN'], ['comunicación', 'COMUNICACIÓN'], ['provisiones', 'ESPACIO PARA PROVISIONES']];
      return <>
        <StepBadge n={3} title={STEPS[2]} />
        <Checklist delay={30} x={60} y={560} w={760} items={items.map(([w, t]) => ({at: loc('interior', word(3, w)), text: t}))} />
      </>;
    }
    case 'floor':
      return <Sticker at={loc('floor', ev.suelo)} x={140} y={330} w={800} text="DÍA 3: TU ESPALDA DICE NO" rot={5} bg={C.white} size={72} />;
    case 'supplies': {
      const items = [['agua', 'AGUA POTABLE'], ['alimentos', 'ALIMENTOS NO PERECEDEROS'], ['linterna', 'LINTERNA'], ['radio', 'RADIO'], ['botiquín', 'BOTIQUÍN']];
      return <>
        <StepBadge n={4} title={STEPS[3]} />
        <Checklist delay={30} x={50} y={560} w={900} items={items.map(([w, t]) => ({at: loc('supplies', word(4, w)), text: t}))} />
      </>;
    }
    case 'opener':
      return <>
        <Checklist x={50} y={560} w={900} items={[{at: loc('opener', ev.abrelatas), text: '¡ABRELATAS!', hot: true}]} />
        <Sticker at={loc('opener', ev.abrelatas) + 8} x={260} y={330} w={560} text="EL HÉROE OLVIDADO" rot={-6} bg={C.yellow} size={64} />
      </>;
    case 'exit':
      return <StepBadge n={5} title={STEPS[4]} />;
    case 'radio':
      return <Checklist x={80} y={330} w={900} items={[{at: 0, text: 'SALIDA SEGURA'}, {at: loc('radio', word(5, 'comunicarte')), text: 'COMUNICACIÓN CON EL EXTERIOR'}]} />;
    case 'trap':
      return <GlitchTitle at={loc('trap', ev.trampa) - 1} text="¡ES UNA TRAMPA!" y={420} size={150} color={C.white} bg={C.red} />;
    case 'family':
      return <Sticker at={20} x={120} y={300} w={840} text="LA REUNIÓN MÁS DIFÍCIL" rot={-4} bg={C.white} size={70} />;
    case 'secret':
      return <Sticker at={2} x={90} y={300} w={900} text="100% NO ES UNA HABITACIÓN SECRETA" rot={3} bg={C.yellow} size={66} />;
    case 'outro':
      return <>
        <GlitchTitle at={2} text="¿TÚ CONSTRUIRÍAS UNO?" y={330} size={130} color={C.black} bg={C.yellow} />
        <Sticker at={30} x={190} y={720} w={700} text="TE LEO EN COMENTARIOS" rot={-3} bg={C.white} size={58} />
        <Sticker at={50} x={90} y={1620} w={900} text="Proyecto conceptual: consulta siempre a profesionales" rot={0} bg={C.black} color={C.white} size={34} />
      </>;
    default: return null;
  }
};

const Progress = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 14, width: `${(f / TL.frames) * 100}%`, background: C.yellow, zIndex: 60}} />;
};

export const MainVideo = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {TL.shots.map((s, i) => {
      const from = fr(s.start); const len = fr(s.end) - from;
      const shake = s.img === 'collapse' ? [fr(TL.ev.divertidos) - from] : s.img === 'trap' ? [fr(TL.ev.trampa) - from] : s.img === 'zombies' ? [0] : [];
      return (
        <Sequence key={i} from={from} durationInFrames={len} name={s.img}>
          <Shot img={IMG[s.img] || s.img} len={len} idx={i} tint={TINT[s.img]} shakeAt={shake} flip={s.img === 'outro'} zoomPunch={s.img === 'collapse' ? 0 : undefined} />
          <FilmLook />
          <ShotOverlay name={s.img} />
          <Flash len={s.img === 'trap' || s.img === 'zombies' ? 8 : 4} color={s.img === 'trap' ? '#f00' : '#fff'} />
        </Sequence>
      );
    })}
    <Subtitles />
    <Progress />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);
