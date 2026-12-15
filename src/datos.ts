export const AYUDAS: Record<string, string> = {N: 'muralla', P: 'berserker', C: 'cazador', A: 'escudera', T: 'vidente'};
export const ORDEN = [1, 2, 3, 4, 5, 6];
export type Info = {nombre: string; personajes: string[]; corto: string; marcador: [number, number]};
export const INFO: Record<number, Info> = {
	1: {nombre: 'MURALLA', personajes: ['muralla'], corto: 'Al comer se planta en esa casilla: intocable salvo por un jinete, pero no vuelve a moverse', marcador: [1, 0]},
	2: {nombre: 'BERSERKER', personajes: ['berserker'], corto: 'Al comer entra en furia y arrasa alrededor; luego queda agotado un turno', marcador: [2, 0]},
	3: {nombre: 'CAZADOR', personajes: ['cazador'], corto: 'Ata con un cabo 3 turnos; solo un cabo tendido a la vez', marcador: [2, 1]},
	4: {nombre: 'ESCUDERA', personajes: ['escudera'], corto: 'Se juega el todo por una pieza en peligro una vez por partida; luego queda aturdida', marcador: [3, 1]},
	5: {nombre: 'VIDENTE', personajes: ['vidente'], corto: 'Invoca otra vez: revive hasta 2 guerreros caídos; ese turno no ataca', marcador: [3, 2]},
	6: {nombre: 'EL EJÉRCITO ENTERO', personajes: ['muralla', 'berserker', 'cazador', 'escudera', 'vidente'], corto: '', marcador: [4, 2]},
};
export const NOMBRE: Record<string, string> = {muralla: 'MURALLA', berserker: 'BERSERKER', cazador: 'CAZADOR', escudera: 'ESCUDERA', vidente: 'VIDENTE'};
/** epitafio de una frase (usuario, 9-dic: "mira la competencia" -- Peon Enmascarado/Gambito Loco cierran
 * cada ronda con una frase corta tipo "Jaula uno. Extinto." en vez de una pantalla de resultado aparte). */
export const EPITAFIO: Record<number, string> = {
	1: 'La Muralla, plantada. No se vuelve a mover jamás.',
	2: 'La furia, descargada. El Berserker, agotado en su propia sangre.',
	3: 'El cabo, cortado. Otro guerrero atado.',
	4: 'La Escudera se jugó el todo. No hubo una segunda vez.',
	5: 'La Vidente invoca otra vez. El ejército, completo.',
};
export const etiqueta = (r: number) => (r <= 5 ? ['PRIMER', 'SEGUNDO', 'TERCER', 'CUARTO', 'QUINTO'][r - 1] + ' GUERRERO' : 'EL ASALTO FINAL');
export const previo = (r: number): [number, number] => { const i = ORDEN.indexOf(r); return i > 0 ? INFO[ORDEN[i - 1]].marcador : [0, 0]; };
