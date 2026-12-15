import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, Loop, OffthreadVideo, random, spring, staticFile} from 'remotion';
import {loadFont as titular} from '@remotion/google-fonts/Cinzel';
import {loadFont as cuerpo} from '@remotion/google-fonts/Fredoka';
import data from './data.json';

export const CIN = titular('normal', {weights: ['800', '900'], subsets: ['latin']}).fontFamily;
export const FRE = cuerpo('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;

export type Linea = {t: number; f: number; ronda: number; hasta: number | null; texto: string; escena: string};
export type Escena = {at: number; tipo: string; ronda: number};
export type Ply = {t: number; dur: number; tipo: string; de: string; a: string; suceso: string; blanca: boolean; id: number; comida: number | null; nuevo: string | null; revivida: number | null; jaque: boolean; mate: boolean; explota: number[]};
export const LIN = data.lineas as Linea[];
export const ESC = data.escenas as Escena[];
export const PAR = data.partidas as unknown as Record<string, {inicio: {id: number; tipo: string; sq: string; nace?: boolean}[]; plies: Ply[]}>;
const PZ = data.piezas as Record<string, string>;

export const TINTA = '#2a2140', ORO = '#ffd23f', ORO2 = '#c98a00', MARMOL = '#f6f1e6', PIEDRA = '#cfc6b2', VINO = '#4a1030', ROJO = '#ff4d5e', CIELO = '#7fe7ff', OLIVA = '#8fae3b';
export const FIELTRO = '#0b4a30', FIELTRO2 = '#1a5c3f', CARMESI = '#7a0f24', PLOMO = '#4d525c', MORADO = '#3a2060';
/** paleta de esta tanda (Navidad): hielo, aurora boreal y pino navideño con vetas doradas (CORTEZA reusaba el marrón de Yggdrasil de la tanda nordica anterior; variedad.py lo detectaba como copiado) */
/** 13-dic: panel re-coloreado para Baraja Maldita (variedad.py: el mismo verde+bronce de Navidad/piratas
 * seguia reapareciendo tanda tras tanda). Vino tinto de mesa de casino + oro de ficha, nunca usado antes. */
export const HIELO = '#7fe0ff', HIELO2 = '#e8fbff', ESCARCHA = '#2f7fa3', AURORA = '#7effc0', AURORA2 = '#b98bff', CORTEZA = '#5c1030', CORTEZA2 = '#7a1840', BRONCE = '#ffd23f';

export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const ramp = (t: number, a: number, b: number, de = 0, hasta = 1, e: (x: number) => number = (x) => x) => interpolate(t, [a, b], [de, hasta], {...clamp, easing: e});
export const suave = Easing.inOut(Easing.cubic), fuera = Easing.out(Easing.cubic), dentro = Easing.in(Easing.cubic);
export const pop = (t: number, at: number) => (t < at ? 0 : spring({frame: (t - at) * 30, fps: 30, config: {damping: 12, stiffness: 170}}));
export const tiembla = (t: number, at: number, f: number, dur = 0.45) => { const k = t < at ? 0 : Math.max(0, 1 - (t - at) / dur); return {x: Math.sin(t * 87) * f * k, y: Math.cos(t * 71) * f * k}; };

/** 15-dic: en Mapa/Precio, aunque el contenido cambiaba (texto, carta), el detector de cambios de escena
 * de un analisis de vídeo real no encontro NINGUN corte en 2.5 minutos -- demasiado gradual, ni rastro de
 * "corte" de verdad. `Corte` pinta un flash de color muy breve (0.1s) justo en el instante del cambio, para
 * que cada cambio de carta/precio sea un corte real, no solo un crossfade suave. */
export const Corte: React.FC<{t: number; at: number; c?: string}> = ({t, at, c = '#fff'}) => {
	const k = t - at;
	if (k < -0.02 || k > 0.16) return null;
	const op = k < 0 ? ramp(k, -0.02, 0, 0, 0.75) : ramp(k, 0, 0.16, 0.75, 0);
	return <AbsoluteFill style={{background: c, opacity: op}} />;
};

export type Clave = [number, number, number, number];
/** si el hueco entre dos claves de camara pasa de `paso` segundos, mete puntos intermedios con una deriva suave:
 * ninguna escena se queda con el mismo plano fijo mas de un instante (detectado el 8-dic: resultados y marcador
 * se quedaban 2+ segundos clavados en la misma clave). */
export const densifica = (claves: Clave[], paso = 1.1, amp = 46): Clave[] => {
	const out: Clave[] = [claves[0]];
	for (let i = 0; i < claves.length - 1; i++) {
		const [t0, x0, y0, z0] = claves[i], [t1, x1, y1, z1] = claves[i + 1];
		/** tope duro: una clave mal encontrada (p.ej. frase() sin match, cayendo en su default de 1e9) no debe
		 * traducirse en un bucle de cientos de millones de iteraciones que cuelga el render (visto 8-dic, Piratas). */
		const n = Math.min(200, Math.floor((t1 - t0) / paso));
		for (let j = 1; j <= n; j++) {
			const f = j / (n + 1), tt = t0 + (t1 - t0) * f;
			out.push([tt, x0 + (x1 - x0) * f + Math.sin(tt * 1.7 + i) * amp, y0 + (y1 - y0) * f + Math.cos(tt * 1.3 + i * 2) * amp * 0.6, z0 + (z1 - z0) * f]);
		}
		out.push(claves[i + 1]);
	}
	return out;
};
export const camara = (t: number, claves: Clave[], giro = 0): React.CSSProperties => {
	let a = claves[0], b = claves[0];
	for (const c of claves) { if (c[0] <= t) { a = c; b = c; } else { b = c; break; } }
	const dur = Math.min(0.5, Math.max(0.01, b[0] - a[0]));
	const k = a === b ? 0 : suave(Math.min(1, Math.max(0, (t - (b[0] - dur)) / dur)));
	const z = Math.max(1, a[3] + (b[3] - a[3]) * k);
	const lim = (v: number, m: number, total: number) => Math.min(total - m / z, Math.max(m / z, v));
	const cx = lim(a[1] + (b[1] - a[1]) * k, 960, 1920), cy = lim(a[2] + (b[2] - a[2]) * k, 540, 1080);
	return {position: 'absolute', width: 1920, height: 1080, transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z}) rotate(${giro}deg)`, transformOrigin: '0 0'};
};

export const Txt: React.FC<{x: number; y: number; s: number; c?: string; f?: string; w?: number; centro?: boolean; borde?: number; max?: number; st?: React.CSSProperties; children: React.ReactNode}> = ({x, y, s, c = '#fff', f = CIN, w, centro, borde, max, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, fontFamily: f, fontSize: s, fontWeight: w ?? (f === CIN ? 900 : 700), color: c, whiteSpace: max ? 'normal' : 'nowrap', width: max, textAlign: centro ? 'center' : 'left', lineHeight: 1.12, translate: centro ? '-50% 0' : undefined, WebkitTextStroke: borde ? `${borde}px ${TINTA}` : undefined, paintOrder: 'stroke fill', ...st}}>{children}</div>
);

/** texto que cae como una losa y levanta polvo */
export const Losa: React.FC<{t: number; at: number; x: number; y: number; s: number; c?: string; children: React.ReactNode}> = ({t, at, x, y, s, c = ORO, children}) => {
	if (t < at) return null;
	const k = ramp(t, at, at + 0.2, 0, 1, dentro);
	return (
		<>
			<Txt x={x} y={y - (1 - k) * 320} s={s} c={c} centro borde={s * 0.16} st={{opacity: Math.min(1, k * 3), scale: `1 ${k < 1 ? 1.15 : 1 + Math.sin(Math.min(1, (t - at - 0.2) * 5) * Math.PI) * -0.12}`, textShadow: '0 12px 0 rgba(42,33,64,.55)'}}>{children}</Txt>
			<Polvareda t={t} at={at + 0.2} x={x} y={y + s} r={s * 2.2} />
		</>
	);
};

export const Polvareda: React.FC<{t: number; at: number; x: number; y: number; r: number}> = ({t, at, x, y, r}) => {
	const k = (t - at) / 0.8;
	if (k < 0 || k > 1) return null;
	return <>{Array.from({length: 14}).map((_, i) => { const lado = i % 2 ? 1 : -1; const d = fuera(k) * r * (0.3 + random('pd' + i)); const tam = 26 + random('pt' + i) * 50 + k * 40; return <div key={i} style={{position: 'absolute', left: x + lado * d - tam / 2, top: y - random('py' + i) * 70 * k - tam / 2, width: tam, height: tam, borderRadius: '50%', background: '#f3e3c8', opacity: 0.75 * (1 - k)}} />; })}</>;
};

/** esquirlas (captura/rotura generica) */
export const Esquirlas: React.FC<{t: number; at: number; x: number; y: number; r: number; n?: number; col?: string}> = ({t, at, x, y, r, n = 18, col = '#4a3c6b'}) => {
	const k = (t - at) / 0.8;
	if (k < 0 || k > 1) return null;
	return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{Array.from({length: n}).map((_, i) => {
		const a = (i / n) * Math.PI * 2 + random('e' + i), d = r * fuera(k) * (0.4 + random('ed' + i)), s = 12 + random('es' + i) * 22;
		return <polygon key={i} points={`0,${-s} ${s * 0.7},${s * 0.5} ${-s * 0.6},${s * 0.4}`} fill={i % 3 ? col : MARMOL} stroke={TINTA} strokeWidth={3} opacity={1 - k * k} transform={`translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d + 260 * k * k}) rotate(${k * 600 + i * 50})`} />;
	})}</svg>;
};

export const Pz: React.FC<{k: string; x: number; y: number; s: number; st?: React.CSSProperties}> = ({k, x, y, s, st}) => <svg viewBox="0 0 150 150" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', ...st}} dangerouslySetInnerHTML={{__html: PZ[k]}} />;

/** 12-dic: ilustracion grande de un pirata (sticker de comic generado en Flow: pieza + ojo gigante +
 * objeto de su poder), para la revelacion de cada ronda -- sustituye al Pz vectorial (cara pegada
 * sobre la silueta) solo en los planos grandes donde el detalle importa, igual que se hizo hoy en
 * el video de los dioses nordicos. */
const ILUSTRA: Record<string, string> = {muralla: 'muralla', berserker: 'berserker', cazador: 'cazador', escudera: 'escudera', vidente: 'vidente'};
export const Ilustracion: React.FC<{k: string; x: number; y: number; s: number; st?: React.CSSProperties; video?: boolean; marco?: boolean; cuadro?: boolean}> = ({k, x, y, s, st, video = true, marco = true, cuadro = false}) => {
	const f = ILUSTRA[k];
	if (!f) return <Pz k={k} x={x} y={y} s={s} st={st} />;
	/* 13-dic: "los personajes en el circulo redondo eso no sirve, no se ven bien" (queja real del usuario) --
	   marco=false quita el circulo bronce de las revelaciones grandes (Intro/Victoria) y deja el personaje
	   grande, sin marco, con solo una viñeta suave que se funde en el fondo.
	   15-dic: el retrato pequeño del panel lateral durante la partida se quedo con el circulo bronce
	   pensando que asi hacia Peon Enmascarado -- visto su video real en el navegador (limite diario de
	   fotogramas agotado), su retrato va recortado en RECTANGULO, sin marco geometrico de ningun tipo
	   (ni circulo bronce ni viñeta circular: "circle closest-side" sigue siendo un circulo de verdad,
	   solo que con el feather mas fino, no sirve aqui). `cuadro` hace un recorte en rectangulo de esquina
	   redondeada en vez de la viñeta circular. */
	const contenido = video ? (
		<Loop durationInFrames={240}>
			<OffthreadVideo src={staticFile(`images/vikingos/${f}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%', scale: '1.3'}} />
		</Loop>
	) : (
		<Img src={staticFile(`images/vikingos/${f}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%', scale: '1.3'}} />
	);
	if (!marco && cuadro) return (
		<div style={{position: 'absolute', left: x, top: y, width: s, height: s, overflow: 'hidden', borderRadius: 18, boxShadow: '0 8px 22px rgba(0,0,0,.45)', border: '3px solid rgba(0,0,0,.4)', boxSizing: 'border-box', ...st}}>
			{contenido}
		</div>
	);
	if (!marco) return (
		/* 13-dic (2a vuelta): "circle" sin tamano explicito usa farthest-corner por defecto -- el 100% de
		   transparencia caia en la ESQUINA del cuadro, asi que a lo largo de los LADOS el degradado nunca
		   llegaba a desvanecerse (quedaba opaco hasta el borde recto) y solo las esquinas se suavizaban:
		   eso se ve como un cuadrado de puntas redondeadas, no como una viñeta (queja real del usuario:
		   "no estan en un circulo estan en un cuadrado"). "closest-side" hace que el 100% caiga justo en
		   el borde mas cercano en TODAS direcciones, asi que el desvanecido es uniforme y redondo de verdad.
		   15-dic: el corte opaco al 48% dejaba mas de la mitad del radio en degradado -- con el personaje
		   ocupando casi todo el recuadro (objectFit cover + scale 1.3), eso se veia como el personaje entero
		   semi-transparente/fantasma (queja real: "los personajes son transparentes, no es como la
		   competencia"). Subido a 88%: opaco en casi todo el recuadro, solo una pluma fina de 12% en el borde
		   para quitar la esquina dura, sin lavar el personaje. */
		<div style={{position: 'absolute', left: x, top: y, width: s, height: s, overflow: 'hidden', boxShadow: `0 0 90px rgba(0,0,0,.55)`, WebkitMaskImage: 'radial-gradient(circle closest-side, #000 88%, transparent 100%)', maskImage: 'radial-gradient(circle closest-side, #000 88%, transparent 100%)', ...st}}>
			{contenido}
		</div>
	);
	return (
		<div style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', overflow: 'hidden', border: `6px solid ${BRONCE}`, boxShadow: `0 0 50px ${BRONCE}99, inset 0 0 40px rgba(20,10,5,.6)`, background: '#1a0f08', ...st}}>
			{contenido}
		</div>
	);
};

const grad = (id: string, paradas: [number, string][]) => <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">{paradas.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>;
export const Defs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			{grad('marmol', [[0, '#ffffff'], [0.55, '#f6f2e8'], [1, '#d3cab6']])}
			{grad('oro', [[0, '#ffe66b'], [1, '#f0a30a']])}
			{grad('rojo', [[0, '#ff5a5f'], [1, '#b3123a']])}
			{grad('bronce', [[0, '#e8a15a'], [1, '#9a5420']])}
			{grad('violeta', [[0, '#8d7cf0'], [1, '#4a36ad']])}
			{grad('rosa', [[0, '#ff8fc4'], [1, '#d6337f']])}
			{grad('piel', [[0, '#ffe0bd'], [1, '#f0ab72']])}
			{grad('negro', [[0, '#6d6190'], [0.45, '#43385f'], [1, '#251c3d']])}
			{grad('fieltro', [[0, '#1f9c63'], [1, '#0b4a30']])}
			{grad('carmesi', [[0, '#e23a56'], [1, '#7a0f24']])}
			{grad('plomo', [[0, '#8d939c'], [1, '#4d525c']])}
			{grad('morado', [[0, '#8d5bd0'], [1, '#3a2060']])}
			{grad('hielo', [[0, HIELO2], [1, HIELO]])}
			{grad('corteza', [[0, CORTEZA2], [1, CORTEZA]])}
			{grad('bronce_runa', [[0, '#f0d99a'], [1, BRONCE]])}
			{grad('aurora', [[0, AURORA], [1, AURORA2]])}
		</defs>
	</svg>
);

/** 13-dic: fondo NUEVO para Baraja Maldita (variedad.py marcó 77% de planos calcados de piratas: el
 * cielo rojo de Marte es el mismo fondo reciclado de TODOS los vídeos anteriores, visible en casi cada
 * escena). Sala de casino de noche: verde oscuro a negro, foco dorado cenital en vez de la esfera roja,
 * palos de baraja flotando en vez de puntos lisos. */
/** 16-dic: runas en vez de palos de baraja -- tema vikingo (video10_vikingos, base de video9_baraja). */
const PALO = (k: number) => {
	if (k === 0) return <>&#5920;</>; // fehu
	if (k === 1) return <>&#5938;</>; // raido
	if (k === 2) return <>&#5943;</>; // wunjo
	return <>&#5951;</>; // othala
};
/** 15-dic: "el video es aburrido" (queja real del usuario, despues de arreglar las pantallas fijas) --
 * causa real: Cielo era UN solo fondo verde fijo para los 14:39 enteros, sin variar nunca, violando la
 * regla de "cada capitulo cambia de estilo visual" (cada "capitulo" aqui es cada ronda/guerrero). Ahora
 * cada ronda (1-5) tinta la mesa del color de su propio guerrero -- muralla acero, berserker sangre,
 * cazador bosque, escudera hielo, la vidente morado -- y las escenas de conjunto (intro/mapa/todas/
 * victoria, sin ronda) se quedan en un azul de fiordo nocturno como "mesa base" (16-dic: ya no es casino,
 * reskin a tema vikingo). */
const TONOS: Record<number, [string, string, string]> = {
	1: ['#4a5560', '#232b32', '#05080a'],
	2: ['#7a1414', '#3a0808', '#0d0202'],
	3: ['#2f4a28', '#162a12', '#050a04'],
	4: ['#4a7a8a', '#1a3a45', '#040a0d'],
	5: ['#5a2a7a', '#2a1040', '#0a0414'],
};
/** 15-dic: visto en directo el vídeo real de Peón Enmascarado (varios momentos: gancho, partida, disparo
 * de poder) -- misma estructura que la nuestra (panel lateral, mini-tablero, banner de poder), pero su
 * ambiente es mucho mas oscuro y de mucho mas contraste: negro casi total con un foco de luz muy concreto
 * y saturado, no un degradado suave que ocupa medio plano. El verde de casino, aun variado por ronda,
 * seguia siendo demasiado "suave"/iluminado de fondo entero (queja real: "asi la gente no se queda").
 * El foco ahora es mas pequeño y el negro domina mucho antes, para ese mismo contraste de foco-en-la-
 * oscuridad en vez de pantalla entera iluminada. */
export const Cielo: React.FC<{t: number; r?: number}> = ({t, r}) => {
	const [a, b, c] = TONOS[r ?? 0] ?? ['#2a3a4a', '#121e2a', '#040810'];
	return (
	<AbsoluteFill style={{background: `radial-gradient(circle at 50% 8%, ${a} 0%, ${b} 26%, ${c} 72%, #000 100%)`}}>
		{Array.from({length: 46}).map((_, i) => { const k = i % 4; const col = k < 2 ? '#9fd8e8' : '#4a5560'; return (
			<div key={i} style={{position: 'absolute', left: random('ex' + i) * 1920, top: ((random('ey' + i) * 1200 - t * (8 + random('ev' + i) * 14)) % 1300 + 1300) % 1300 - 60, fontSize: 16 + random('er' + i) * 20, color: col, opacity: 0.14 + 0.16 * random('eo' + i), transform: `rotate(${random('erot' + i) * 360}deg)`}}>{PALO(k)}</div>
		); })}
		<div style={{position: 'absolute', left: '50%', top: -300, width: 760, height: 760, borderRadius: '50%', translate: '-50% 0', background: 'radial-gradient(circle, rgba(255,210,80,.65) 0%, rgba(255,180,40,.22) 38%, transparent 64%)'}} />
		<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: 'repeating-linear-gradient(100deg, rgba(0,0,0,0) 0 120px, rgba(0,0,0,.3) 120px 124px)'}} />
		<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, boxShadow: 'inset 0 0 260px rgba(0,0,0,.75)'}} />
	</AbsoluteFill>
	);
};

/** 12-dic: tablero en perspectiva 3D de verdad (vista baja, casillas que huyen hacia el horizonte,
 * luces de borde de color), para los planos de gancho/presentacion -- visto en Peon Enmascarado
 * (sus intros usan esto, no el plano cenital plano que usamos en el juego). CSS puro (conic-gradient
 * en damero + perspective/rotateX), nada de libreria 3D nueva. */
export const Tablero3D: React.FC<{x: number; y: number; w: number; h: number; colA?: string; colB?: string; luzI?: string; luzD?: string}> = ({x, y, w, h, colA = '#e0624a', colB = '#fff0d2', luzI = '#ff5a5f', luzD = '#7effc0'}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', perspective: 900}}>
		<div style={{position: 'absolute', left: '50%', bottom: 0, width: w * 1.6, height: h * 2.6, transform: 'translateX(-50%) rotateX(63deg)', transformOrigin: 'bottom center', backgroundImage: `conic-gradient(${colA} 90deg, ${colB} 90deg 180deg, ${colA} 180deg 270deg, ${colB} 270deg)`, backgroundSize: '160px 160px', boxShadow: `inset 0 0 0 6px ${TINTA}` }} />
		<div style={{position: 'absolute', left: 0, top: 0, width: w * 0.08, height: h, background: `linear-gradient(90deg, ${luzI}, transparent)`, opacity: 0.55}} />
		<div style={{position: 'absolute', right: 0, top: 0, width: w * 0.08, height: h, background: `linear-gradient(-90deg, ${luzD}, transparent)`, opacity: 0.55}} />
		<div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: 'linear-gradient(to bottom, rgba(10,5,15,.0) 55%, rgba(10,5,15,.85) 100%)'}} />
	</div>
);

/** casillas coral y crema (siempre las mismas) */
export const Casillas: React.FC<{x: number; y: number; c: number; n?: number; m?: number; gris?: boolean; marco?: boolean}> = ({x, y, c, n = 8, m = 8, gris, marco = true}) => (
	<>
		{marco && <div style={{position: 'absolute', left: x - c * 0.14, top: y - c * 0.14, width: c * n + c * 0.28, height: c * m + c * 0.28, borderRadius: 10, background: gris ? '#5d6376' : 'linear-gradient(135deg,#ffe66b,#c98a00)', border: `5px solid ${TINTA}`, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(30,10,40,.35)'}} />}
		{Array.from({length: n * m}).map((_, i) => { const claro = ((i % n) + Math.floor(i / n)) % 2 === 0; return <div key={i} style={{position: 'absolute', left: x + (i % n) * c, top: y + Math.floor(i / n) * c, width: c + 0.5, height: c + 0.5, background: gris ? (claro ? '#cfd3dd' : '#767d91') : claro ? 'linear-gradient(135deg, #fff0d2, #ffdca8)' : 'linear-gradient(135deg, #e0624a, #bd3f45)'}} />; })}
	</>
);

export const Marmol: React.FC<{x: number; y: number; w: number; h: number; r?: number; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 18, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: `repeating-linear-gradient(112deg, rgba(160,148,125,.0) 0 90px, rgba(160,148,125,.22) 92px 95px, rgba(160,148,125,0) 99px 170px), linear-gradient(160deg, #fffdf7, ${MARMOL} 45%, ${PIEDRA})`, border: `6px solid ${TINTA}`, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(30,10,40,.35)', ...st}}>{children}</div>
);

/** mesa de fieltro verde con canto de oro: el panel nuevo de esta tanda */
export const Fieltro: React.FC<{x: number; y: number; w: number; h: number; r?: number; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 22, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: `radial-gradient(circle at 30% 20%, #228a56, ${FIELTRO} 70%)`, border: `7px solid ${ORO2}`, outline: `3px solid ${TINTA}`, outlineOffset: -10, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(10,20,15,.4)', ...st}}>{children}</div>
);

export const Greca: React.FC<{x: number; y: number; w: number; h?: number; c?: string}> = ({x, y, w, h = 26, c = ORO2}) => {
	const u = h * 1.5, n = Math.floor(w / u);
	return <svg width={w} height={h} style={{position: 'absolute', left: x + (w - n * u) / 2, top: y, overflow: 'visible'}}>{Array.from({length: n}).map((_, i) => <path key={i} d={`M${i * u} ${h} V0 H${i * u + u * 0.8} V${h * 0.7} H${i * u + u * 0.4} V${h * 0.4} M${i * u} ${h} H${i * u + u}`} stroke={c} strokeWidth={5} fill="none" />)}</svg>;
};

/** una carta (as/figura) marcada: usada en el marcador y en los efectos */
export const Carta: React.FC<{x: number; y: number; w: number; h: number; pinta?: string; col?: string; ang?: number; st?: React.CSSProperties}> = ({x, y, w, h, pinta = '♠', col = '#151416', ang = 0, st}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: w * 0.1, background: '#fbfbf8', border: `${Math.max(3, w * 0.045)}px solid ${TINTA}`, boxSizing: 'border-box', rotate: `${ang}deg`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: w * 0.5, color: col, fontWeight: 900, boxShadow: '0 8px 0 rgba(10,20,15,.3)', ...st}}>{pinta}</div>
);

/** ficha de casino dorada: marcador (reemplaza al laurel) */
export const Ficha: React.FC<{x: number; y: number; s: number; c?: string; st?: React.CSSProperties}> = ({x, y, s, c = ORO, st}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', ...st}}>
		<circle cx={50} cy={50} r={46} fill={c} stroke={TINTA} strokeWidth={6} />
		<circle cx={50} cy={50} r={30} fill="none" stroke={TINTA} strokeWidth={5} strokeDasharray="10 9" />
		{Array.from({length: 8}).map((_, i) => <rect key={i} x={46} y={2} width={8} height={16} rx={3} fill="#fff" stroke={TINTA} strokeWidth={3} transform={`rotate(${i * 45} 50 50)`} />)}
	</svg>
);

export const Rayo: React.FC<{t: number; at: number; x: number; y0: number; y1: number; w?: number}> = ({t, at, x, y0, y1, w = 22}) => {
	const k = t - at;
	if (k < 0 || k > 0.5) return null;
	const pts = Array.from({length: 9}).map((_, i) => `${x + (i && i < 8 ? (random('r' + i + Math.floor(t * 30)) - 0.5) * 160 : 0)},${y0 + ((y1 - y0) * i) / 8}`).join(' ');
	return (
		<>
			<AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 0.8 - k * 3)}} />
			<svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}><polyline points={pts} fill="none" stroke="#fff6b0" strokeWidth={w * 2.2} opacity={0.5 * (1 - k * 2)} /><polyline points={pts} fill="none" stroke="#fff" strokeWidth={w} opacity={1 - k * 2} /></svg>
		</>
	);
};

/** dado rodando */
export const Dado: React.FC<{x: number; y: number; s: number; giro: number}> = ({x, y, s, giro}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: `rotate(${giro}deg)`}}>
		<rect x={6} y={6} width={88} height={88} rx={18} fill="#fbfbf8" stroke={TINTA} strokeWidth={7} />
		{[[30, 30], [70, 30], [30, 70], [70, 70], [50, 50]].map(([cx, cy]) => <circle key={cx + '' + cy} cx={cx} cy={cy} r={8} fill={TINTA} />)}
	</svg>
);

/** puff de humo (purpurina de magia / puro de casino) */
export const Humo: React.FC<{t: number; at: number; x: number; y: number; col?: string}> = ({t, at, x, y, col = '#cfd3dd'}) => {
	const k = (t - at) / 1.1;
	if (k < 0 || k > 1) return null;
	return <>{Array.from({length: 16}).map((_, i) => { const a = random('hu' + i) * Math.PI * 2; const d = fuera(k) * (60 + random('hd' + i) * 170); const s = 30 + random('hs' + i) * 70 + k * 90; return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * d - s / 2, top: y + Math.sin(a) * d * 0.6 - s / 2 - k * 90, width: s, height: s, borderRadius: '50%', background: col, opacity: 0.55 * (1 - k)}} />; })}</>;
};

export const Chispero: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
	const k = (t - at) / 0.7;
	if (k < 0 || k > 1) return null;
	return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{Array.from({length: 22}).map((_, i) => {
		const a = -Math.PI / 2 + (random('s' + i) - 0.5) * 2.4, v = 130 + random('sv' + i) * 260;
		const px = (q: number) => x + Math.cos(a) * v * q, py = (q: number) => y + Math.sin(a) * v * q + 280 * q * q;
		return <line key={i} x1={px(Math.max(0, k - 0.12))} y1={py(Math.max(0, k - 0.12))} x2={px(k)} y2={py(k)} stroke={i % 3 ? ORO : '#ff7a1a'} strokeWidth={9 * (1 - k) + 2} strokeLinecap="round" />;
	})}</svg>;
};

export const actualDe = (t: number, filtro: (l: Linea) => boolean) => [...LIN].reverse().find((l) => filtro(l) && t >= l.t - 0.15);

/** panel de corteza de Yggdrasil con canto de bronce rúnico: el panel nuevo de esta tanda (sustituye al mimbre/fieltro) */
export const Rama: React.FC<{x: number; y: number; w: number; h: number; r?: number; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 24, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: `repeating-linear-gradient(100deg, rgba(0,0,0,0) 0 14px, rgba(0,0,0,.14) 15px 17px), radial-gradient(circle at 30% 18%, ${CORTEZA2}, ${CORTEZA} 70%)`, border: `7px solid ${BRONCE}`, outline: `3px solid ${TINTA}`, outlineOffset: -10, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(10,15,25,.4)', ...st}}>{children}</div>
);

/** piedra ruica (particula/decoracion, sustituye al ovillo de lana) */
export const Runa: React.FC<{x: number; y: number; s: number; ang?: number; col?: string}> = ({x, y, s, ang = 0, col = HIELO}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `rotate(${ang}deg)`}}>
		<rect x={10} y={10} width={80} height={80} rx={12} fill={col} stroke={TINTA} strokeWidth={6} />
		<path d="M30 70 L50 30 L70 70 M38 55 H62" fill="none" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
	</svg>
);

/** carambano cruzado (reemplaza a las agujas de punto / efecto de poder generico) */
export const Carambano: React.FC<{x: number; y: number; s: number; giro?: number}> = ({x, y, s, giro = 0}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `rotate(${giro}deg)`}}>
		<line x1={10} y1={90} x2={90} y2={10} stroke={HIELO} strokeWidth={7} strokeLinecap="round" /><circle cx={10} cy={90} r={7} fill="#fbfbf8" stroke={TINTA} strokeWidth={3} />
		<line x1={10} y1={10} x2={90} y2={90} stroke={HIELO} strokeWidth={7} strokeLinecap="round" /><circle cx={10} cy={10} r={7} fill="#fbfbf8" stroke={TINTA} strokeWidth={3} />
	</svg>
);

/** 12-dic: el texto de cada poder ya NO usa siempre el mismo tratamiento grafico (visto en Peon
 * Enmascarado: cada ronda cambia entre comic plano, cromatico/doble imagen vibrante, sello diagonal...).
 * Elige el estilo segun el propio suceso, para que varie dentro del MISMO video, no solo entre videos. */
export const GritoGrande: React.FC<{t: number; at: number; suceso: string; texto: string; c: string}> = ({t, at, suceso, texto, c}) => {
	if (t < at) return null;
	const k = ramp(t, at, at + 0.22, 0, 1, fuera);
	const comun: React.CSSProperties = {position: 'absolute', left: 960, top: 500, translate: '-50% -50%', fontFamily: CIN, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center'};
	if (suceso === 'nudo') {
		// cromatico/doble imagen vibrante (glitch), como "¡GUAJOLOTES!" de la competencia
		const j = Math.sin(t * 40) * 6;
		return (
			<>
				<div style={{...comun, fontSize: 128, color: '#ff4df0', opacity: 0.7 * k, translate: `calc(-50% + ${j}px) calc(-50% + 3px)`}}>{texto}</div>
				<div style={{...comun, fontSize: 128, color: '#4de8ff', opacity: 0.7 * k, translate: `calc(-50% - ${j}px) calc(-50% - 3px)`}}>{texto}</div>
				<div style={{...comun, fontSize: 128, color: '#fff', opacity: k, scale: `${1 + (1 - k) * 0.3}`}}>{texto}</div>
			</>
		);
	}
	if (suceso === 'polvora') {
		// explosivo: entra enorme y se asienta, con sacudida
		const s = ramp(t, at, at + 0.15, 1.7, 1, dentro) + Math.sin(Math.max(0, t - at - 0.15) * 30) * Math.max(0, 0.08 - (t - at - 0.15));
		return <div style={{...comun, fontSize: 140, color: c, WebkitTextStroke: `14px ${TINTA}`, paintOrder: 'stroke fill', opacity: k, scale: `${s}`, rotate: '-4deg'}}>{texto}</div>;
	}
	if (suceso === 'ancla') {
		// sello diagonal estampado, como las tarjetas de "REPORTE"
		return <div style={{...comun, fontSize: 100, color: '#fff', background: c, padding: '14px 46px', borderRadius: 16, border: `8px solid ${TINTA}`, rotate: '-7deg', opacity: k, scale: `${ramp(t, at, at + 0.2, 1.6, 1, dentro)}`}}>{texto}</div>;
	}
	// resto (salva/revive): comic plano con contorno blanco grueso, como "¡Y SE CLAVAN!"
	return <div style={{...comun, fontSize: 118, color: c, WebkitTextStroke: `11px #fff`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${TINTA}`, opacity: k, scale: `${1 + (1 - k) * 0.5}`}}>{texto}</div>;
};

/** 12-dic: iconos de poder dibujados ENCIMA del propio tablero (visto en Peon Enmascarado: herraduras/remolinos
 * marcando la casilla afectada, no solo un circulo generico). Uno distinto por poder, mismo tamano de casilla. */
export const IconoPoder: React.FC<{suceso: string; x: number; y: number; s: number}> = ({suceso, x, y, s}) => {
	const cx = x + s / 2, cy = y + s / 2;
	if (suceso === 'ancla') return (
		<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
			<circle cx={50} cy={50} r={44} fill="rgba(42,33,64,.55)" stroke={BRONCE} strokeWidth={6} />
			<path d="M50 20 V62 M38 32 H62 M50 62 C30 62 26 46 30 38 M50 62 C70 62 74 46 70 38" fill="none" stroke={BRONCE} strokeWidth={7} strokeLinecap="round" />
			<circle cx={50} cy={24} r={7} fill="none" stroke={BRONCE} strokeWidth={6} />
		</svg>
	);
	if (suceso === 'polvora') return (
		<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
			<circle cx={50} cy={50} r={44} fill="rgba(90,20,10,.55)" stroke="#ff6a3a" strokeWidth={6} />
			<rect x={34} y={38} width={32} height={34} rx={5} fill="none" stroke="#ff6a3a" strokeWidth={7} />
			<path d="M34 50 H66 M40 32 Q50 18 60 32" fill="none" stroke="#ff6a3a" strokeWidth={7} strokeLinecap="round" />
		</svg>
	);
	if (suceso === 'nudo') return (
		<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
			<circle cx={50} cy={50} r={44} fill="rgba(20,50,60,.55)" stroke={HIELO} strokeWidth={6} />
			<path d="M30 40 C30 25 70 25 70 40 C70 55 30 45 30 60 C30 75 70 75 70 60" fill="none" stroke={HIELO} strokeWidth={8} strokeLinecap="round" />
		</svg>
	);
	if (suceso === 'salva') return (
		<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
			<circle cx={50} cy={50} r={44} fill="rgba(60,30,80,.55)" stroke={AURORA2} strokeWidth={6} />
			<path d="M50 22 C30 30 26 55 40 72 C46 64 50 58 50 58 C50 58 54 64 60 72 C74 55 70 30 50 22 Z" fill="none" stroke={AURORA2} strokeWidth={7} />
		</svg>
	);
	if (suceso === 'revive') return (
		<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
			<circle cx={50} cy={50} r={44} fill="rgba(60,50,10,.55)" stroke={ORO} strokeWidth={6} />
			<rect x={30} y={44} width={40} height={30} rx={5} fill="none" stroke={ORO} strokeWidth={7} />
			<path d="M30 44 V36 C30 26 70 26 70 36 V44" fill="none" stroke={ORO} strokeWidth={7} />
			<circle cx={50} cy={58} r={6} fill={ORO} />
		</svg>
	);
	return null;
};

/** esquirlas de hielo que se funden (particula generica nueva, sustituye a la lana) */
export const Escarcha: React.FC<{t: number; at: number; x: number; y: number; col?: string}> = ({t, at, x, y, col = HIELO2}) => {
	const k = (t - at) / 1.0;
	if (k < 0 || k > 1) return null;
	return <>{Array.from({length: 14}).map((_, i) => { const a = random('wl' + i) * Math.PI * 2; const d = fuera(k) * (50 + random('wd' + i) * 160); const s = 10 + random('ws' + i) * 16; return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * d - s / 2, top: y + Math.sin(a) * d * 0.6 - s / 2 - k * 70, width: s, height: s * 2.2, borderRadius: s * 0.3, background: col, opacity: 0.8 * (1 - k), rotate: `${a}rad`}} />; })}</>;
};
