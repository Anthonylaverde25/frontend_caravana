import { SimulationPreset } from './types';

/**
 * Simulated readings of a hand-filled ING-02 (no AI involved): the header cells as the agent would
 * return them — the purchase, and each category line N° 1..4 with its head, sex (only a Ternero
 * marks M, H or Mixto) and optional machos/hembras — and the RAZAS POR CATEGORÍA table as rows
 * (Cat. N°, raza, pelaje, cab. raza). They run against EntryOrderTestSeeder (provider "Consignataria
 * Test Ingreso", CUIT 30-71555000-4, and its establishments "Campo El Ombú (TEST ING)" and "Estancia
 * La Porteña (TEST ING)"):
 *     php artisan tenants:seed --class=EntryOrderTestSeeder
 */

const REQUIRES = ' Requiere EntryOrderTestSeeder.';

const base = {
	templateCode: 'ING-02',
	templateTitle: 'Orden de Ingreso de Hacienda Externa',
	category: 'ENTRY' as const
};

/** Lines 1 to 4 of the categories table, blank: each case writes the ones it uses. */
const blankLines = Object.fromEntries(
	[1, 2, 3, 4].flatMap((n) => [
		[`categoria_${n}`, ''],
		[`cabezas_${n}`, ''],
		[`sexo_${n}`, ''],
		[`machos_${n}`, ''],
		[`hembras_${n}`, '']
	])
);

const purchase = {
	orden_ingreso: '',
	proveedor: 'Consignataria Test Ingreso',
	cuit_proveedor: '30-71555000-4',
	establecimiento: 'Campo El Ombú (TEST ING)',
	renspa_origen: '02.345.6.78901/01',
	fecha_compra: '30/09/2026',
	responsable: 'Juan Pérez',
	...blankLines,
	peso_aprox: '180',
	desbaste: '3,5',
	observaciones: ''
};

const line = (n: number, categoria: string, cabezas: string, extra: { sexo?: string; machos?: string; hembras?: string } = {}) => ({
	[`categoria_${n}`]: categoria,
	[`cabezas_${n}`]: cabezas,
	[`sexo_${n}`]: extra.sexo ?? '',
	[`machos_${n}`]: extra.machos ?? '',
	[`hembras_${n}`]: extra.hembras ?? ''
});

const breed = (cat_nro: string, raza: string, pelaje: string, cabezas = '') => ({ cat_nro, raza, pelaje, cabezas });

export const ING02_HAPPY_PATH: SimulationPreset = {
	...base,
	scenario: 'HAPPY_PATH',
	scenarioLabel: '🟢 10 terneros mixtos (6 M / 4 H) Braford Colorado',
	scenarioDescription:
		'Proveedor por CUIT, establecimiento por nombre, Ternero marcado Mixto con 6 machos y 4 hembras, una sola raza (sin Cat. N°: es de la única categoría). La orden queda de 6 machos y 4 hembras.' +
		REQUIRES,
	context: { ...purchase, ...line(1, 'Ternero', '10', { sexo: 'Mixto', machos: '6', hembras: '4' }), observaciones: 'Tropa pareja, llega en dos jaulas.' },
	rows: [breed('', 'Braford', 'Colorado')]
};

export const ING02_COW_HEIFER: SimulationPreset = {
	...base,
	scenario: 'SHEET_CASES',
	scenarioLabel: '🟢 Vaca Adulta + Vaquillona, una raza cada una',
	scenarioDescription:
		'Dos categorías de sexo fijo (no se marca SEXO): 12 Vaca Adulta Hereford Pampa (Cat. 1) y 8 Vaquillona Angus Negro (Cat. 2). La orden queda de hembras.' +
		REQUIRES,
	context: { ...purchase, ...line(1, 'Vaca Adulta', '12'), ...line(2, 'Vaquillona', '8'), peso_aprox: '370', desbaste: '3' },
	rows: [breed('1', 'Hereford', 'Pampa'), breed('2', 'Angus', 'Negro')]
};

export const ING02_CALVES_AND_HEIFERS: SimulationPreset = {
	...base,
	scenario: 'SHEET_CASES',
	scenarioLabel: '🟡 Terneros mixtos + Vaquillonas, dos razas en cada una',
	scenarioDescription:
		'Ternero 10 Mixto (6 M / 4 H) con Braford Colorado 6 y Brangus Negro 4; Vaquillona 5 con Angus Negro 3 y Hereford Pampa 2. Aviso: con terneros de dos razas el formulario pide machos y hembras por raza, y la hoja los da por categoría; se cargan por raza o quedan para la recepción.' +
		REQUIRES,
	context: {
		...purchase,
		...line(1, 'Ternero', '10', { sexo: 'Mixto', machos: '6', hembras: '4' }),
		...line(2, 'Vaquillona', '5'),
		peso_aprox: '210'
	},
	rows: [breed('1', 'Braford', 'Colorado', '6'), breed('1', 'Brangus', 'Negro', '4'), breed('2', 'Angus', 'Negro', '3'), breed('2', 'Hereford', 'Pampa', '2')]
};

export const ING02_UNDECLARED_SEX: SimulationPreset = {
	...base,
	scenario: 'SHEET_CASES',
	scenarioLabel: '🟢 Terneros sin sexo declarado, raza sin Cat. N°',
	scenarioDescription:
		'Ternero 6 marcado Mixto sin machos ni hembras: el sexo se anota por caravana al recibir. Una sola categoría: la raza sin Cat. N° es de ella.' + REQUIRES,
	context: { ...purchase, ...line(1, 'Ternero', '6', { sexo: 'Mixto' }), peso_aprox: '185', desbaste: '' },
	rows: [breed('', 'Angus', 'Colorado')]
};

export const ING02_SAME_BREED_TWO_CATEGORIES: SimulationPreset = {
	...base,
	scenario: 'SHEET_CASES',
	scenarioLabel: '🟢 Terneros machos + Vaquillonas, todos Angus Negro',
	scenarioDescription:
		'La misma raza y pelaje en dos categorías: Ternero 6 marcado M y Vaquillona 4, Angus Negro en la Cat. 1 y en la Cat. 2. La orden queda de 6 machos y 4 hembras.' +
		REQUIRES,
	context: { ...purchase, ...line(1, 'Ternero', '6', { sexo: 'M' }), ...line(2, 'Vaquillona', '4'), peso_aprox: '200' },
	rows: [breed('1', 'Angus', 'Negro'), breed('2', 'Angus', 'Negro')]
};

export const ING02_WARNINGS: SimulationPreset = {
	...base,
	scenario: 'WARNINGS',
	scenarioLabel: '🟡 Raza sin categoría, sexo en una Vaquillona y razas que no cierran',
	scenarioDescription:
		'El proveedor se reconoce por el CUIT aunque el nombre esté a medias, y el establecimiento por el RENSPA aunque el nombre no coincida. Avisos: la Vaquillona trae una casilla de sexo marcada (se ignora: fija el suyo), una raza no dice su Cat. N° con dos categorías (vale para toda la tropa) y las razas del Novillito suman 7 de 6 cabezas.' +
		REQUIRES,
	context: {
		...purchase,
		proveedor: 'Consignataria Test',
		establecimiento: 'El Ombú',
		...line(1, 'Novillito', '6'),
		...line(2, 'Vaquillona', '4', { sexo: 'H' })
	},
	rows: [breed('1', 'Angus', 'Negro', '4'), breed('1', 'Brangus', 'Negro', '3'), breed('', 'Hereford', 'Pampa')]
};

export const ING02_REPAIR_ERROR: SimulationPreset = {
	...base,
	scenario: 'REPAIR_ERROR',
	scenarioLabel: '🔴 Ternero con M y H marcados, categoría que no existe',
	scenarioDescription:
		'Contradicciones del papel: el Ternero trae M y H marcados y machos + hembras no suman sus cabezas; un renglón dice "Vaquiyona"; una raza apunta a la Cat. 3, que la hoja no tiene, y Hereford con pelaje Negro, que no es de la raza. El chip rojo del encabezado abre la guía de errores.' +
		REQUIRES,
	context: {
		...purchase,
		...line(1, 'Ternero', '10', { sexo: 'M, H', machos: '7', hembras: '4' }),
		...line(2, 'Vaquiyona', '5')
	},
	rows: [breed('1', 'Braford', 'Colorado'), breed('3', 'Hereford', 'Negro')]
};

export const ING02_PRESETS = {
	HAPPY_PATH: ING02_HAPPY_PATH,
	WARNINGS: ING02_WARNINGS,
	REPAIR_ERROR: ING02_REPAIR_ERROR
};

/** Every case, listed: the three scenarios plus the troops the purchase form declares. */
export const ING02_SHEET_CASES: SimulationPreset[] = [
	ING02_HAPPY_PATH,
	ING02_COW_HEIFER,
	ING02_CALVES_AND_HEIFERS,
	ING02_UNDECLARED_SEX,
	ING02_SAME_BREED_TWO_CATEGORIES,
	ING02_WARNINGS,
	ING02_REPAIR_ERROR
].map((preset) => ({ ...preset, scenario: 'SHEET_CASES' }));
