import React from 'react';
import {AbsoluteFill, Audio, random, staticFile, useCurrentFrame} from 'remotion';
import {Defs, ESC, FRE, CIN, LIN, Rama, ORO, TINTA, HIELO, BRONCE, AURORA2, Txt, dentro, fuera, pop, ramp} from './Comun';
import {Intro} from './Intro';
import {Ficha, Fin, Mapa, Todas, Victoria} from './Escenas';
import {Partida} from './Juego';
import data from './data.json';

/** campanita navideña que se balancea al sonar (sustituye al cuerno de guerra de la tanda anterior) */
const Cuerno: React.FC<{x: number; y: number; s: number; ang: number}> = ({x, y, s, ang}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, transform: `rotate(${ang}deg)`, transformOrigin: '50% 10%'}}>
		<path d="M50 14 C50 10 54 10 54 14 C72 18 78 36 78 52 C78 62 82 68 86 72 H14 C18 68 22 62 22 52 C22 36 28 18 46 14 C46 10 50 10 50 14 Z" fill="url(#bronce_runa)" stroke={TINTA} strokeWidth={6} />
		<rect x={44} y={72} width={12} height={10} rx={4} fill="url(#bronce_runa)" stroke={TINTA} strokeWidth={5} />
		<circle cx={50} cy={90} r={7} fill="url(#bronce_runa)" stroke={TINTA} strokeWidth={5} />
	</svg>
);

/** llamada: rama de corteza con cuerno de guerra que sube desde abajo */
const Suscribete: React.FC<{t: number}> = ({t}) => {
	const l = LIN.find((x) => x.texto.includes('campanita') && t >= x.t && t < x.f + 1.0);
	if (!l) return null;
	const clic = l.t + (l.f - l.t) * 0.6;
	const sube = ramp(t, l.t, l.t + 0.35, 240, 0, fuera) + ramp(t, l.f + 0.6, l.f + 1.0, 0, 240, dentro);
	const si = t >= clic;
	const enJuego = l.escena === 'juego';
	return (
		<div style={{position: 'absolute', left: enJuego ? 430 : 0, top: sube, width: 1920, height: 1080, scale: enJuego ? '0.82' : '1', transformOrigin: '1450px 1046px'}}>
			<Rama x={470} y={888} w={980} h={158} r={70} />
			<div style={{position: 'absolute', left: 660, top: 922, width: 580, height: 90, borderRadius: 50, background: si ? '#7a0f24' : 'linear-gradient(#ffe66b,#f0a30a)', border: `6px solid ${TINTA}`, boxSizing: 'border-box', scale: `${Math.abs(t - clic) < 0.09 ? 0.9 : 1}`}} />
			<Txt x={950} y={934} s={52} c={si ? '#fff' : TINTA} centro>{si ? 'SUSCRITO' : 'SUSCRÍBETE'}</Txt>
			<Cuerno x={1290} y={910} s={110} ang={si ? Math.sin((t - clic) * 24) * 22 * Math.max(0.25, 1 - (t - clic) / 2) : 0} />
			{si && [0, 1].map((i) => { const k = ((t - clic) * 1.4 + i * 0.5) % 1; return <div key={i} style={{position: 'absolute', left: 1345 - 40 - k * 90, top: 965 - 40 - k * 90, width: 80 + k * 180, height: 80 + k * 180, borderRadius: '50%', border: `6px solid ${ORO}`, opacity: 1 - k, boxSizing: 'border-box'}} />; })}
		</div>
	);
};

/** tres transiciones nuevas de esta tanda: grieta de hielo, luna de aurora que rueda, cortina de corteza */
const Transiciones: React.FC<{t: number}> = ({t}) => (
	<>{ESC.slice(1).map((e, j) => {
		const k = (t - e.at) / 0.32;
		if (Math.abs(k) >= 1) return null;
		const tapa = k < 0 ? ramp(k, -1, -0.1, 0, 1, fuera) : ramp(k, 0.1, 1, 1, 0, dentro);
		if (j % 3 === 0) {
			return <svg key={j} width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<line x1={-200 + tapa * 2300} y1={-100} x2={-900 + tapa * 2300} y2={1200} stroke={HIELO} strokeWidth={26} strokeLinecap="round" />
				<line x1={2100 - tapa * 2300} y1={-100} x2={2900 - tapa * 2300} y2={1200} stroke={HIELO} strokeWidth={26} strokeLinecap="round" />
				<circle cx={-200 + tapa * 2300} cy={-100} r={22} fill="#fbfbf8" stroke={TINTA} strokeWidth={4} /><circle cx={2100 - tapa * 2300} cy={-100} r={22} fill="#fbfbf8" stroke={TINTA} strokeWidth={4} />
			</svg>;
		}
		if (j % 3 === 1) {
			const d = (k < 0 ? -1 : 1) * (1 - tapa) * 1400;
			return <div key={j} style={{position: 'absolute', left: 960 - 500 + d, top: 540 - 500, width: 1000, height: 1000, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%,${AURORA2},#2f7fa3 60%,#0a1420)`, border: `16px solid ${TINTA}`, boxSizing: 'border-box', transform: `rotate(${k * 540}deg)`}} />;
		}
		return <AbsoluteFill key={j} style={{background: '#1a2a38', opacity: tapa * 0.96}}>
			{Array.from({length: 50}).map((_, i) => { const a = random('h' + i) * Math.PI * 2 + k * 2, d = random('hd' + i) * 1300; return <div key={i} style={{position: 'absolute', left: 960 + Math.cos(a) * d - 160, top: 540 + Math.sin(a) * d * 0.6 - 60, width: 320, height: 120, borderRadius: 60, background: i % 2 ? BRONCE : '#4a3420', opacity: Math.min(1, tapa * 2)}} />; })}
		</AbsoluteFill>;
	})}</>
);

export const Video: React.FC = () => {
	const t = useCurrentFrame() / 30;
	let i = 0;
	while (i + 1 < ESC.length && t >= ESC[i + 1].at) i++;
	const s = ESC[i];
	const hasta = ESC[i + 1]?.at ?? data.total / 30;
	return (
		<AbsoluteFill style={{fontFamily: CIN, background: '#0a1420', overflow: 'hidden'}}>
			<Defs />
			<Audio src={staticFile('mix.m4a')} />
			{s.tipo === 'intro' && <Intro t={t} hasta={hasta} />}
			{s.tipo === 'mapa' && <Mapa t={t} at={s.at} hasta={hasta} />}
			{s.tipo === 'ficha' && <Ficha r={s.ronda} t={t} at={s.at} hasta={hasta} />}
			{s.tipo === 'juego' && <Partida r={s.ronda} t={t} />}
			{s.tipo === 'fin' && <Fin r={s.ronda} t={t} at={s.at} hasta={hasta} />}
			{s.tipo === 'todas' && <Todas t={t} at={s.at} hasta={hasta} />}
			{s.tipo === 'victoria' && <Victoria t={t} at={s.at} />}
			<Suscribete t={t} />
			<Transiciones t={t} />
		</AbsoluteFill>
	);
};
export const _pop = pop, _fre = FRE;
