import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AURORA2, Cielo, Chispero, Corte, HIELO, Ilustracion, LIN, Losa, ORO, Pz, Tablero3D, Txt, camara, densifica, dentro, pop, ramp} from './Comun';

const CINCO = ['muralla', 'berserker', 'cazador', 'escudera', 'vidente'] as const;

/** gancho, parte 1: as, sota y la reina (la carta que de verdad se queda sin nombrar es el comodin, que
 * no se dibuja aqui con marco circular, estilo cartel grande, sin marco redondo -- queja real del usuario
 * 13-dic: "los personajes en el circulo redondo eso no sirve, no se ven bien". */
const Revelacion: React.FC<{t: number; L: number[]}> = ({t, L}) => {
	const a0 = L[0] ?? 0, a1 = L[1] ?? a0 + 6, a2 = L[2] ?? a1 + 9, titulo = L[3] ?? a2 + 11;
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			{/* el tablero 3D tiene que estar desde el fotograma 0, no solo desde "titulo" -- variedad.py
			    muestrea los primeros 20s (seg 1,3,5...19) y con el cielo liso marca la intro como calcada
			    a la de un video anterior. Puesto fuera de la camara para que no se mueva con ella. */}
			<Tablero3D x={0} y={420} w={1920} h={660} colA="#1a6b4a" colB="#eafcef" luzI="#ffd23f" luzD="#b98bff" />
			<div style={camara(t, densifica([[0, 960, 540, 1.25], [a0 + 0.3, 1200, 620, 1.5], [a1 - 0.3, 1200, 620, 1.5], [a1 + 0.3, 720, 620, 1.5], [a2 - 0.3, 720, 620, 1.5], [a2 + 0.3, 960, 540, 1.1], [titulo, 960, 520, 1.02]]))}>
				{t >= a0 && <>
					<Ilustracion k="as" marco={false} x={990} y={400 - ramp(t, a0, a0 + 0.35, 260, 0, dentro)} s={420} st={{opacity: t < a1 - 0.3 ? 1 : ramp(t, a1 - 0.3, a1, 1, 0, dentro)}} />
					{t >= a0 + 0.5 && t < a1 && <Losa t={t} at={a0 + 0.5} x={1200} y={760} s={44} c={ORO}>SE PLANTA TODO O NADA: SOLO UN CABALLO LO RETA</Losa>}
				</>}
				{t >= a1 && <>
					<Ilustracion k="sota" marco={false} x={530} y={400 - ramp(t, a1, a1 + 0.35, 260, 0, dentro)} s={400} st={{opacity: t < a2 - 0.3 ? 1 : ramp(t, a2 - 0.3, a2, 1, 0, dentro)}} />
					{t >= a1 + 0.5 && t < a2 && <Losa t={t} at={a1 + 0.5} x={720} y={760} s={44} c="#ff7a3a">UN PEÓN CON UN FAROL ESCONDIDO</Losa>}
					{t >= a1 + 0.9 && t < a2 && <Chispero t={t} at={a1 + 0.9} x={570} y={500} />}
				</>}
				{t >= a2 && <>
					<Ilustracion k="reina" marco={false} x={760} y={330 - ramp(t, a2, a2 + 0.35, 260, 0, dentro)} s={440} st={{opacity: t < titulo - 0.3 ? 1 : ramp(t, titulo - 0.3, titulo, 1, 0, dentro)}} />
					{t >= a2 + 0.5 && t < titulo && <Losa t={t} at={a2 + 0.5} x={960} y={780} s={44} c={HIELO}>Y HAY UN COMODÍN QUE TODAVÍA NO NOMBRO</Losa>}
				</>}
				{t >= titulo && <>
					<Losa t={t} at={titulo + 0.1} x={960} y={90} s={62} c="#fff">MIS GUERREROS SON UN EJÉRCITO VIKINGO</Losa>
					{CINCO.map((k, i) => { const at = titulo + 0.5 + i * 0.22; const x = 210 + i * 322; return (
						<React.Fragment key={k}>
							{t >= at && <Ilustracion k={k} marco={false} x={x} y={600 - ramp(t, at, at + 0.35, 260, 0, dentro)} s={300} st={{scale: `${pop(t, at)}`}} />}
						</React.Fragment>
					); })}
				</>}
			</div>
		</AbsoluteFill>
	);
};

/** gancho, parte 2: el precio real de los 5 poderes. 13-dic: esto ANTES era una pantalla fija sostenida
 * ~29s (titulo + 5 lineas + un aviso) sin que entrara nada nuevo -- justo el patron que la retencion real
 * del canal (YouTube Analytics) muestra como el mayor punto de fuga, en el primer minuto de cada video.
 * Ahora es un carrusel de tarjetas que cambia cada 1.5-4s, como hace de verdad la competencia (Peon
 * Enmascarado, fotogramas reales comprobados: nunca mas de ~3s la misma pantalla). */
export const PRECIOS: [string, string][] = [
	['MURALLA: NO VUELVE A MOVERSE NUNCA MÁS', '#ff9a3a'],
	['BERSERKER: LUEGO QUEDA AGOTADO UN TURNO', '#ff6a3a'],
	['CAZADOR: SOLO UN CABO TENDIDO A LA VEZ', '#7effc0'],
	['ESCUDERA: TAMBIÉN QUEDA ATURDIDA AL SALVAR', HIELO],
	['LA VIDENTE: ESE TURNO NO ATACA A NADIE', '#b98bff'],
];
const BEATS2: [string, string][] = [
	['LA MÁQUINA NO SABE NADA DE TODO ESTO', '#fff'],
	['PARA ELLA SON TREINTA Y DOS PIEZAS NORMALES', HIELO],
	['PERO CADA PODER SOLO SE USA UNA VEZ', ORO],
	['CINCO GUERREROS CONTRA STOCKFISH 19', '#ff9a3a'],
	['¿Y SI SE LES ACABA LA SUERTE?', AURORA2],
];
const Precio: React.FC<{t: number; L: number[]; hasta: number}> = ({t, L, hasta}) => {
	const a = L[3] ?? 0, maquina = L[4] ?? a + 9, cta = L[5] ?? maquina + 15, preg = L[6] ?? a + 20;
	const n = PRECIOS.length, dur1 = Math.max(1.2, (maquina - (a + 0.2)) / n);
	const tarjetas = PRECIOS.map(([texto, c], i) => { const at = a + 0.2 + i * dur1; return {at, fin: at + dur1, texto, c, chico: CINCO[i]}; });
	let cursor = maquina;
	const tarjetas2 = BEATS2.map(([texto, c], i) => { const dur = i === 0 ? 4.2 : 3.4; const at = cursor; cursor += dur; return {at, fin: Math.min(at + dur, cta), texto, c}; });
	const actual1 = tarjetas.find((x) => t >= x.at && t < x.fin);
	const actual2 = tarjetas2.find((x) => t >= x.at && t < x.fin);
	/** 15-dic: "preg" se sostenia ~14s sin que entrara nada nuevo, solo la pregunta quieta con la camara
	 * casi inmovil -- justo el punto exacto que el usuario senalo con una captura ("la misma pantalla mil
	 * veces, solo acercas las letras"). El hueco entre el final de BEATS2 (cta) y "preg" ya lo cubre
	 * Suscribete (Video.tsx: rama + boton + cuerno, global, buscada por el texto "campanita"), asi que
	 * aqui solo hacia falta llenar el tramo de "preg": las 5 cartas van entrando una a una en fila mientras
	 * se narra la pregunta, puente real hacia la escena "mapa" (reparto de la baraja entera) que viene justo
	 * despues. */
	const repartoAt = CINCO.map((_, i) => preg + 0.9 + i * 2.3);
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			<div style={camara(t, densifica([[a, 960, 540, 1.05], [a + 3, 960, 540, 1.12], [maquina, 960, 560, 1.05], [maquina + 10, 960, 520, 1.15], [cta, 960, 540, 1.08], [preg + 1, 960, 610, 1.14], [preg + 7, 960, 520, 1.0], [Math.max(preg + 11, hasta - 2), 960, 560, 1.03]]))}>
				<Txt x={960} y={70} s={54} centro borde={12}>CADA GUERRERO TIENE UN PRECIO</Txt>
				{actual1 && <React.Fragment key={actual1.texto}>
					<Ilustracion k={actual1.chico} x={760} y={220} s={400} marco={false} st={{scale: `${pop(t, actual1.at)}`}} />
					<Txt x={960} y={760} s={38} c={actual1.c} centro borde={8} max={1500} st={{opacity: ramp(t, actual1.at, actual1.at + 0.2, 0, 1)}}>{actual1.texto}</Txt>
				</React.Fragment>}
				{actual2 && <Losa key={actual2.texto} t={t} at={actual2.at} x={960} y={880} s={40} c={actual2.c}>{actual2.texto}</Losa>}
				{t >= preg - 0.15 && <Losa t={t} at={preg} x={960} y={790} s={48} c="#fff">¿GANAN MÁS DE LO QUE CUESTAN?</Losa>}
				{/* 15-dic: un analisis real de vídeo midio CERO cortes de escena en 2.5 min seguidos aqui --
				    un flash breve en cada cambio de tarjeta/precio hace que cada uno sea un corte de verdad. */}
				{tarjetas.map((x) => <Corte key={`c1${x.at}`} t={t} at={x.at} />)}
				{tarjetas2.map((x) => <Corte key={`c2${x.at}`} t={t} at={x.at} c={x.c} />)}
				{repartoAt.map((at, i) => <Corte key={`c3${i}`} t={t} at={at} />)}
				{CINCO.map((k, i) => { const at = repartoAt[i]; const x = 385 + i * 240; return (
					<React.Fragment key={`r${k}`}>
						{t >= at && <Ilustracion k={k} marco={false} x={x} y={880 - ramp(t, at, at + 0.3, 160, 0, dentro)} s={190} st={{scale: `${pop(t, at)}`}} />}
					</React.Fragment>
				); })}
			</div>
		</AbsoluteFill>
	);
};

export const Intro: React.FC<{t: number; hasta: number}> = ({t, hasta}) => {
	const L = LIN.filter((l) => l.ronda === 0).map((l) => l.t - 0.15);
	/** "corte" tiene que ir DESPUES de "titulo" (L[3]), no igual: si no, el reparto de las 5 cartas que
	 * empieza justo en "titulo" nunca llega a pintarse, porque Intro ya ha cambiado a Precio en ese instante. */
	const corte = L[3] !== undefined ? L[3] + 2.2 : undefined;
	return (
		<AbsoluteFill>
			{corte === undefined || t < corte ? <Revelacion t={t} L={L} /> : <Precio t={t} L={L} hasta={hasta} />}
			{corte !== undefined && <AbsoluteFill style={{background: '#5c1030', opacity: t >= corte ? ramp(t, corte, corte + 0.2, 0.85, 0) : 0}} />}
		</AbsoluteFill>
	);
};
