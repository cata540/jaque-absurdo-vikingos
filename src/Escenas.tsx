import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Carambano, Casillas, Cielo, Corte, Rama, Esquirlas, Ficha as Chip, FRE, Escarcha, Ilustracion, LIN, Linea, Losa, ORO, ORO2, PAR, Polvareda, Pz, ROJO, TINTA, Txt, HIELO, AURORA, BRONCE, CORTEZA, camara, densifica, Clave, dentro, fuera, pop, ramp, tiembla} from './Comun';
import {EPITAFIO, INFO, NOMBRE, ORDEN, etiqueta, previo} from './datos';
import {Partida, maquina, dibujo, estado} from './Juego';
import {PRECIOS} from './Intro';

const lineasDe = (r: number, esc: string) => LIN.filter((l) => l.ronda === r && l.escena === esc);
const frase = (L: Linea[], f: (x: string) => boolean, def = 1e9) => L.find((l) => f(l.texto))?.t ?? def;

/** rama de corteza que se desliza: el plan de hoy (sustituye al costurero de mimbre)
 * 15-dic: el panel se quedaba con el mismo texto quieto 7-12s (una vez por ronda, dos veces: "mi plan" y
 * "plan de la maquina") sin que pasara NADA mas -- queja real del usuario ("la misma pantalla mucho rato,
 * no va a subir la retencion"), encontrada con un barrido de fotogramas cada 15s por todo el vídeo. A
 * mitad de su tiempo en pantalla (no solo al entrar) el texto da un pulso real de brillo + escala, para
 * que algo visible cambie de verdad a mitad de la escena, no solo la camara de fondo. `fin` es cuando ese
 * panel desaparece (lo pasa quien lo llama: el siguiente plan, o el final real de la escena). */
const Plan: React.FC<{t: number; at: number; fin: number; x: number; y: number; w: number; h: number; titulo: string; texto: string}> = ({t, at, fin, x, y, w, h, titulo, texto}) => {
	if (t < at) return null;
	const k = ramp(t, at, at + 0.35, 0, 1, fuera);
	const pulso = at + Math.max(1.2, (fin - at) * 0.55);
	const brillo = t >= pulso && t < pulso + 0.6 ? ramp(t, pulso, pulso + 0.25, 0, 1, fuera) * ramp(t, pulso + 0.25, pulso + 0.6, 1, 0, dentro) : 0;
	return (
		<Rama x={x} y={y} w={w} h={h} st={{translate: `${(1 - k) * -w}px 0`, overflow: 'hidden'}}>
			<Txt x={44} y={30} s={46} c={ORO}>{titulo}</Txt>
			<Txt x={44} y={100} s={40} c="#fff" f={FRE} w={500} max={w - 88} st={{scale: `${1 + brillo * 0.06}`, textShadow: brillo > 0.02 ? `0 0 ${34 * brillo}px ${ORO}` : undefined}}>{texto.charAt(0).toUpperCase() + texto.slice(1)}</Txt>
		</Rama>
	);
};

// ---------- mapa de reglas: las lee la ronda -1 ----------
const CARTAS_MAPA = ['muralla', 'berserker', 'cazador', 'escudera'] as const;
const POS_MAPA: [number, number][] = [[460, 540], [1460, 540], [460, 880], [1460, 880]];
export const Mapa: React.FC<{t: number; at: number; hasta: number}> = ({t, at, hasta}) => {
	/** la ronda -1 narra UN pirata por frase (7 lineas: intro, 4 piratas, quinto tapado, el rey de verdad), no 3 marcadores
	 * sueltos: la camara tiene que visitar cada uno segun se nombra (8-dic, pantalla fija detectada: antes la camara
	 * se quedaba clavada ~100s tras la 3a linea mientras la narracion seguia otras 4 lineas mas). La ultima clave usa
	 * el "hasta" real de la escena (no una estimacion): si no, la camara se vuelve a congelar en el tramo final. */
	const L = LIN.filter((l) => l.ronda === -1).map((l) => l.t - 0.15);
	const l0 = L[0] ?? at + 1;
	const lp = [1, 2, 3, 4].map((i) => L[i] ?? l0 + 4 + i * 20);
	const l5 = L[5] ?? lp[3] + 6, l6 = L[6] ?? l5 + 6;
	/** 15-dic: cada carta se quedaba con su nombre quieto ~20s (una frase entera contando poder+precio)
	 * sin que entrara NADA nuevo hasta que llegaba la carta siguiente -- justo la "pantalla fija" que el
	 * usuario volvio a senalar hoy ("que sea mas dinamico"). A mitad de cada carta (estimado: cuando la
	 * frase pasa de contar el poder a contar el precio) la etiqueta cambia de nombre a precio real, el
	 * mismo texto corto que se repite despues en el gancho (PRECIOS), con su propio pulso de camara. */
	const finDe = (i: number) => (i < 3 ? lp[i + 1] - 0.1 : l5);
	const precioAt = lp.map((lt, i) => lt + (finDe(i) - lt) * 0.55);
	const claves: Clave[] = [[at, 960, 420, 1.3], [l0 + 0.3, 960, 540, 1.05]];
	lp.forEach((lt, i) => { const [px, py] = POS_MAPA[i]; claves.push([lt - 0.1, px, py, 1.75], [lt + 2.3, px, py, 1.55], [precioAt[i] - 0.15, px, py, 1.68]); });
	claves.push([l5, 960, 540, 1.15], [l6, 960, 640, 1.02], [Math.max(l6 + 1, hasta - 1), 960, 720, 1.06]);
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			<div style={camara(t, densifica(claves))}>
				<Txt x={960} y={60} s={78} centro borde={14}>EL EJÉRCITO DE HOY</Txt>
				{t >= l0 && <Losa t={t} at={l0} x={960} y={300} s={46} c="#fff">CUATRO GUERREROS VIKINGOS, Y UN QUINTO QUE NO SE NOMBRA</Losa>}
				{CARTAS_MAPA.map((k, i) => {
					if (t < lp[i]) return null;
					const [gx, gy] = POS_MAPA[i];
					const yaPrecio = t >= precioAt[i];
					return (
						<React.Fragment key={k}>
							<Ilustracion k={k} marco={false} x={gx - 150} y={gy - 150 - ramp(t, lp[i], lp[i] + 0.35, 300, 0, dentro) + Math.sin(t * 2.2 + i) * 10} s={300} st={{scale: `${pop(t, lp[i])}`, rotate: `${(i % 2 ? 1 : -1) * 3}deg`}} />
							<Txt x={gx} y={gy + 175} s={yaPrecio ? 27 : 38} c={yaPrecio ? PRECIOS[i][1] : ORO} centro borde={yaPrecio ? 6 : 8} max={yaPrecio ? 360 : undefined} st={{scale: `${pop(t, yaPrecio ? precioAt[i] : lp[i] + 0.15)}`}}>{yaPrecio ? PRECIOS[i][0] : NOMBRE[k]}</Txt>
						</React.Fragment>
					);
				})}
				{/* 15-dic: un analisis real de vídeo midio CERO cortes de escena en 2.5 min seguidos entre el
				    gancho y aqui -- un flash breve en cada llegada de carta y cada cambio a precio real. */}
				{lp.map((at, i) => <Corte key={`m1${i}`} t={t} at={at} />)}
				{precioAt.map((at, i) => <Corte key={`m2${i}`} t={t} at={at} c={PRECIOS[i][1]} />)}
				{t >= l0 + 0.6 && Array.from({length: 10}).map((_, i) => <Carambano key={i} x={120 + (i * 173) % 1800} y={((t * 40 + i * 97) % 1150) - 40} s={34} giro={t * 25 + i * 20} />)}
				{t >= l5 && <Losa t={t} at={l5} x={960} y={160} s={40} c="#fff">Y UNA QUINTA QUE TODAVÍA NO SE REVELA</Losa>}
				{t >= l6 && <Losa t={t} at={l6} x={960} y={960} s={42} c={ORO}>DETECTOR DE PODER: SE MARCA EN VOZ ALTA</Losa>}
			</div>
		</AbsoluteFill>
	);
};

// ---------- demostracion breve del poder (una por dios) ----------
const Demo: React.FC<{r: number; t: number; at: number; gris: boolean}> = ({r, t, at, gris}) => {
	const c = 122, bx = 120, by = 290;
	const pz = (k: string, cx: number, cy: number, extra?: React.CSSProperties, key?: string) => <Pz key={key} k={k} x={bx + cx * c - 5} y={by + cy * c - 12} s={c + 10} st={extra} />;
	const T = 3.6, u = Math.max(0, t - at), v = u % T;
	const k1 = Math.min(1, Math.max(0, (v - 0.4) / 0.6));
	let dentroDe: React.ReactNode = null;
	/* 16-dic: sin iconos SVG propios todavia para los 5 vikingos (pendiente generar) -- esta mini-demo usa
	   la pieza clasica correspondiente como marcador de posicion (torre/peon/caballo/alfil/dama), consistente
	   con el tipo real que ocupan en el motor (N/P/C/A/T). Sustituir por iconos propios cuando existan. */
	if (r === 1) { dentroDe = <>{pz('wr', 2, 2)}{v > 0.9 && <Txt x={bx + 2.6 * c} y={by - 10} s={40} c={ORO} centro borde={9}>MURALLA PLANTADA</Txt>}</>; }
	else if (r === 2) { dentroDe = <>{pz('wn', 3.5, 1.5, {opacity: v % 1.8 < 0.9 ? 0 : 1})}{pz('wp', v % 1.8 < 0.9 ? 2 : 3.5, v % 1.8 < 0.9 ? 2 : 1.5)}{v > 0.6 && <Txt x={bx + 3 * c} y={by - 10} s={40} c={ORO} centro borde={9}>¡FURIA!</Txt>}</>; }
	else if (r === 3) { dentroDe = <>{pz('wn', 2, 2)}{pz('wn', 3.5, 1.5, {filter: v > 0.9 ? 'drop-shadow(0 0 18px #7fe0ff)' : undefined, opacity: v > 0.9 ? 0.5 : 1})}{v > 1.2 && <Txt x={bx + 2.6 * c} y={by + 1.6 * c} s={40} c={ORO} centro borde={9}>CABO TENDIDO</Txt>}</>; }
	else if (r === 4) { dentroDe = <>{pz('wb', 2 + k1 * 1.6, 2)}{v > 1.2 && <Txt x={bx + 3.4 * c} y={by - 10} s={40} c={ORO} centro borde={9}>SALVADO</Txt>}</>; }
	else { dentroDe = <>{pz('wq', 1.4, 2)}{v > 0.8 && pz('wq', 3.4, 1.6, {opacity: Math.min(1, (v - 0.8) * 3)})}<Escarcha t={v} at={0.9} x={bx + 2.5 * c} y={by + 2.5 * c} col="#eafcff" /></>; }
	return (
		<>
			<Casillas x={bx} y={by} c={c} n={5} m={5} gris={gris} />
			{gris ? pz(maquina('q'), 2, 2) : dentroDe}
		</>
	);
};

// ---------- presentacion de un dios: la peana se da la vuelta ----------
export const Ficha: React.FC<{r: number; t: number; at: number; hasta: number}> = ({r, t, at, hasta}) => {
	const I = INFO[r];
	const L = lineasDe(r, 'ficha');
	const k = I.personajes[0];
	const rompe = at + 1.1;
	const plan = frase(L, (x) => x.includes('Mi plan'));
	/** "reglas" (SU PODER + demo) tiene que durar desde poco despues de la revelacion hasta que empiece a
	 * sonar "Mi plan": antes dependia de L[1] (la 2a linea de la ronda en guion.txt), pero esa linea no
	 * siempre es la del plan de la maquina — en varias rondas coincidia casi con "plan" y la demo del poder
	 * no llegaba a verse nunca (detectado el 8-dic, Baraja). */
	const reglas = Math.min(rompe + 0.6, plan - 0.6);
	/** el panel "MI PLAN" no puede quedarse puesto el resto de la escena mientras la narracion pasa a hablar
	 * del plan de la maquina (pantalla fija detectada el 8-dic junto con el bug de arriba): en cuanto empieza
	 * esa frase, cambia de panel. La ultima clave de camara usa "hasta" (el final real de la escena, pasado
	 * desde Video.tsx), nunca una estimacion, para que la camara no se congele en el tramo final tampoco. */
	const maquina = frase(L, (x) => x.includes('plan de la máquina'));
	const s = tiembla(t, rompe, 24, 0.4);
	const enPlan = t >= plan - 0.2 && t < maquina - 0.2;
	const enMaquina = t >= maquina - 0.2;
	return (
		<AbsoluteFill style={{translate: `${s.x}px ${s.y}px`}}>
			<Cielo t={t} r={r} />
			<div style={camara(t, densifica([[at, 1400, 560, 1.5], [rompe - 0.1, 1400, 520, 1.55], [rompe + 0.5, 960, 540, 1], [plan + 0.2, 960, 560, 1.02], [Math.max(plan + 1, hasta - 1), 960, 600, 1.06]]))}>
				<Rama x={1050} y={840} w={700} h={170} />
				<Txt x={1400} y={908} s={64} c="#fff" centro>{t >= rompe ? I.nombre : '¿ ?'}</Txt>
				<div style={{position: 'absolute', left: 1010, top: 70, width: 780, height: 780, perspective: 1400}}>
					<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${ramp(t, at + 0.3, rompe, 0, -180, dentro)}deg)`}}>
						<div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 40, background: CORTEZA, border: `8px solid ${BRONCE}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Carambano x={390} y={390} s={240} /></div>
						<Ilustracion k={k} marco={false} x={40} y={40} s={700} st={{backfaceVisibility: 'hidden', transform: 'rotateY(-180deg)'}} />
					</div>
				</div>
				<Esquirlas t={t} at={rompe} x={1400} y={500} r={420} col="#dff6ff" />
				<Txt x={520} y={70} s={40} c="#fff" centro borde={9} st={{scale: `${pop(t, rompe + 0.2)}`}}>{etiqueta(r)}</Txt>
				{t >= reglas - 0.3 && !enPlan && !enMaquina && <>
					<Txt x={425} y={125} s={54} c={ORO} centro borde={11}>SU PODER</Txt>
					<Txt x={425} y={198} s={36} c="#fff" f={FRE} centro borde={9} max={700}>{I.corto}</Txt>
					<Demo r={r} t={t} at={reglas} gris={false} />
				</>}
				{enPlan && <Plan t={t} at={plan} fin={maquina} x={70} y={270} w={920} h={400} titulo="MI PLAN" texto={(LIN.find((l) => l.t === plan)?.texto ?? '').replace(/^Mi plan[^:]*: ?/, '')} />}
				{enMaquina && <Plan t={t} at={maquina} fin={hasta} x={70} y={270} w={920} h={400} titulo="PLAN DE LA MÁQUINA" texto={(LIN.find((l) => l.t === maquina)?.texto ?? '').replace(/^El plan de la máquina[^:,]*,? ?/, '')} />}
			</div>
			<AbsoluteFill style={{background: '#eafcff', opacity: t >= rompe ? ramp(t, rompe, rompe + 0.3, 0.8, 0) : 0}} />
		</AbsoluteFill>
	);
};

// ---------- resultado de la manga ----------
export const Fin: React.FC<{r: number; t: number; at: number; hasta: number}> = ({r, t, at, hasta}) => {
	const I = INFO[r];
	const gano = I.marcador[0] > previo(r)[0];
	const sig = ORDEN[ORDEN.indexOf(r) + 1];
	/** epitafio de una frase en vez de pantalla de resultado aparte (usuario, 9-dic: "mira la competencia" --
	 * Peon Enmascarado/Gambito Loco cierran cada ronda con una frase corta sobre el propio tablero congelado,
	 * no con una tarjeta nueva que gira). Mucho mas rapido que antes (2.2s+ -> 1.7s). */
	const corte = at + 1.7;
	const sello = at + 1.0;
	if (t < at + 0.9) return <Partida r={r} t={at - 0.05 + (t - at) * 0.3} />;
	if (t < corte) {
		return (
			<AbsoluteFill>
				<Partida r={r} t={at - 0.05} />
				<AbsoluteFill style={{background: 'linear-gradient(rgba(10,20,32,0) 30%, rgba(10,20,32,.92) 72%)', opacity: ramp(t, at + 0.9, at + 1.15, 0, 1)}} />
				<Losa t={t} at={sello} x={960} y={900} s={44} c={gano ? AURORA : '#ff8a90'}>{EPITAFIO[r] ?? I.nombre}</Losa>
			</AbsoluteFill>
		);
	}
	const marc = I.marcador;
	const ant = previo(r);
	const sube = corte + 0.5;
	/** marcador en una sola tablilla con "VS" al centro, en vez de dos bloques sueltos sobre el cielo desnudo
	 * (usuario, 9-dic: "mira la competencia" -- variedad.py seguia marcando esta pantalla como calcada de
	 * la de Mi suegra, mismo diseño de circulos en fila). */
	return (
		<AbsoluteFill>
			<Cielo t={t} r={r} />
			<div style={camara(t, densifica([[corte, 960, 540, 1.08], [corte + 0.4, 960, 540, 1], [hasta, 960, 540, 1.05]]))}>
				<Rama x={210} y={230} w={1500} h={640} r={50}>
					{[0, 1].map((l) => <React.Fragment key={l}>
						<Txt x={360 + l * 790} y={56} s={46} centro borde={10} c={l ? '#ff9aa6' : ORO}>{l ? 'MÁQUINA' : 'EJÉRCITO'}</Txt>
						<Txt x={360 + l * 790} y={430} s={170} centro borde={24} st={{scale: `${marc[l] !== ant[l] && t >= sube ? 1 + Math.max(0, 0.5 - (t - sube)) : 1}`}}>{t >= sube ? marc[l] : ant[l]}</Txt>
						<div style={{position: 'absolute', left: 90 + l * 790, top: 160, width: 540, display: 'flex', flexWrap: 'wrap', gap: 12}}>
							{Array.from({length: 6}).map((_, i) => <svg key={i} viewBox="0 0 100 100" width={56} height={56} style={{opacity: i < (t >= sube ? marc[l] : ant[l]) ? 1 : 0.22}}>
								{l ? <><circle cx={50} cy={50} r={44} fill="#5a6b78" stroke={TINTA} strokeWidth={6} /><circle cx={50} cy={50} r={14} fill={TINTA} /><rect x={44} y={2} width={12} height={22} fill="#5a6b78" stroke={TINTA} strokeWidth={5} /><rect x={44} y={76} width={12} height={22} fill="#5a6b78" stroke={TINTA} strokeWidth={5} /><rect x={2} y={44} width={22} height={12} fill="#5a6b78" stroke={TINTA} strokeWidth={5} /><rect x={76} y={44} width={22} height={12} fill="#5a6b78" stroke={TINTA} strokeWidth={5} /></> :
									<><circle cx={50} cy={50} r={44} fill="#f3e8d6" stroke={TINTA} strokeWidth={6} /><path d="M50 22 C34 38 24 48 24 60 C24 70 32 76 40 72 C38 80 34 86 28 90 L72 90 C66 86 62 80 60 72 C68 76 76 70 76 60 C76 48 66 38 50 22 Z" fill={TINTA} /></>}
							</svg>)}
						</div>
					</React.Fragment>)}
					<div style={{position: 'absolute', left: 700, top: 250, width: 100, height: 100, borderRadius: '50%', background: CORTEZA, border: `6px solid ${BRONCE}`}}><Txt x={50} y={30} s={40} c="#fff" centro>VS</Txt></div>
				</Rama>
				{sig !== undefined && <Txt x={960} y={940} s={40} c="#fff" centro borde={9}>{etiqueta(sig)}</Txt>}
			</div>
		</AbsoluteFill>
	);
};

// ---------- el asalto final: revelacion de los cuatro piratas visibles (el quinto, el cofre, se revela DENTRO de la partida) ----------
const CUATRO = ['muralla', 'berserker', 'cazador', 'escudera'];
export const Todas: React.FC<{t: number; at: number; hasta: number}> = ({t, at, hasta}) => {
	const L = lineasDe(6, 'todas');
	const plan = frase(L, (x) => x.includes('Mi plan'));
	/** mismo bug que en Ficha (8-dic): el panel "MI PLAN" se quedaba puesto el resto de la escena mientras
	 * la narracion ya hablaba del plan de la maquina, y la camara se congelaba tras plan+0.4. */
	const maquina = frase(L, (x) => x.includes('plan de la máquina'));
	const enPlan = t >= plan - 0.2 && t < maquina - 0.2, enMaquina = t >= maquina - 0.2;
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			<div style={camara(t, densifica([[at, 1520, 760, 1.7], [at + 0.8, 1520, 760, 1.7], [plan - 0.4, 960, 540, 1], [plan + 0.4, 960, 540, 1.04], [Math.max(plan + 1.2, hasta - 1), 960, 580, 1.1]]))}>
				{t < plan - 0.2 && <>
					<Losa t={t} at={at + 0.6} x={960} y={40} s={100} c={ORO}>3 – 2</Losa>
					{CUATRO.map((k, i) => { const a = at + 0.55 + i * 0.4; const x = 1480 - i * 360, y = 860 - i * 90; return <React.Fragment key={k}>
						<Rama x={x} y={y} w={380} h={1100 - y} r={8} />
						{t >= a && <><Ilustracion k={k} marco={false} x={x + 40} y={y - 290 - ramp(t, a, a + 0.3, 600, 0, dentro)} s={300} /><Escarcha t={t} at={a + 0.3} x={x + 190} y={y} col="#eafcff" /></>}
					</React.Fragment>; })}
				</>}
				{t >= plan - 0.2 && <>
					<Casillas x={1030} y={170} c={100} />
					{estado(6, 0).ps.map((p, i) => <Pz key={p.id} k={dibujo(p.tipo)} x={1030 + (p.q.charCodeAt(0) - 97) * 100 - 6} y={170 + (8 - Number(p.q[1])) * 100 - 12} s={112} st={{scale: `${pop(t, plan - 0.2 + (i % 16) * 0.03)}`}} />)}
					{enPlan && <Plan t={t} at={plan} fin={maquina} x={70} y={400} w={900} h={400} titulo="MI PLAN" texto={(LIN.find((l) => l.t === plan)?.texto ?? '').replace(/^Mi plan[^:]*: ?/, '')} />}
					{enMaquina && <Plan t={t} at={maquina} fin={hasta} x={70} y={400} w={900} h={400} titulo="PLAN DE LA MÁQUINA" texto={(LIN.find((l) => l.t === maquina)?.texto ?? '').replace(/^El plan de la máquina[^:,]*,? ?/, '')} />}
				</>}
			</div>
		</AbsoluteFill>
	);
};

export const Victoria: React.FC<{t: number; at: number}> = ({t, at}) => {
	const L = lineasDe(6, 'victoria');
	/** 15-dic: buscaba una frase ("¿Qué personaje...") que no existe tal cual en el guion real (la
	 * pregunta de comentarios va dentro de la misma frase que "La pregunta de hoy era...") -- frase()
	 * nunca encontraba match y devolvia su default (1e9), asi que la escena entera (24s) se quedaba
	 * clavada en la primera mitad (marcador 4-2 quieto) y la segunda mitad (la pregunta a los
	 * comentarios) NUNCA llegaba a verse. Encontrado revisando esta escena entera tras la queja de hoy
	 * ("que sea mas dinamico"), no por una frase literal nueva: buscando el texto que SI esta en la linea. */
	const preg = frase(L, (x) => x.includes('La pregunta de hoy'));
	/** el quinto personaje real es El Comodín (el rey disfrazado) */
	const CINCO = [...CUATRO, 'vidente'];
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			{/** pantalla fija: aunque la escena es corta, la camara tiene que moverse igual (8-dic) */}
			<div style={camara(t, densifica([[at, 960, 540, 1.12], [at + 2.0, 960, 460, 1.0], [at + 5.5, 960, 540, 1.06]]))}>
			{t < preg - 0.15 && <>
				{CINCO.map((k, i) => <Ilustracion key={k} k={k} marco={false} x={60 + i * 285} y={560 - Math.abs(Math.sin(t * 3.4 + i)) * 40} s={290} st={{scale: `${pop(t, at + 0.2 + i * 0.1)}`}} />)}
				<Losa t={t} at={at + 0.3} x={960} y={70} s={66} c={ORO}>GANA EL EJÉRCITO VIKINGO</Losa>
				<Losa t={t} at={at + 2.0} x={960} y={330} s={160} c="#fff">4 – 2</Losa>
			</>}
			{t >= preg - 0.15 && <>
				<Txt x={960} y={60} s={62} centro borde={14}>¿QUÉ PERSONAJE ES MÁS PELIGROSO?</Txt>
				{CINCO.map((k, i) => <React.Fragment key={k}>
					<div style={{position: 'absolute', left: 90 + i * 362, top: 300 + Math.sin(t * 2 + i) * 14, width: 330, height: 330, borderRadius: 36, background: `radial-gradient(circle,#1a3a4a,${CORTEZA})`, border: `9px solid ${BRONCE}`, boxSizing: 'border-box', scale: `${pop(t, preg + i * 0.16)}`}} />
					<Ilustracion k={k} marco={false} x={110 + i * 362} y={310 + Math.sin(t * 2 + i) * 14} s={290} st={{scale: `${pop(t, preg + i * 0.16)}`}} />
					<Txt x={255 + i * 362} y={660} s={30} centro borde={8}>{NOMBRE[k]}</Txt>
				</React.Fragment>)}
				<Txt x={960} y={770} s={46} c={ORO} f={FRE} centro borde={10}>Dímelo en los comentarios</Txt>
			</>}
			</div>
			{Array.from({length: 50}).map((_, i) => <div key={i} style={{position: 'absolute', left: random('vx' + i) * 1920 + Math.sin(t * 2 + i) * 40, top: (((t - at) * (0.1 + random('vv' + i) * 0.18) + random('vy' + i)) % 1) * 1200 - 80, width: 24 + random('vw' + i) * 20, height: 24 + random('vw' + i) * 20, borderRadius: '50%', background: i % 2 ? HIELO : BRONCE, border: `4px solid ${TINTA}`, rotate: `${t * 150 + i * 40}deg`}} />)}
		</AbsoluteFill>
	);
};
