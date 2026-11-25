import type { EntryOrder, EntryOrderReceiptSheet } from '@/features/entry-orders/types';
import type { Ing03SheetModel } from './ing03SheetModel';

/**
 * What the order leaves to each line, as the scan reads it — the sex on a troop of both sexes, the
 * category when a sex admits several of the order's, the breed on one of several — and how the sheet
 * asks for it.
 */
export const ing03LayoutOf = (
	order: Pick<EntryOrder, 'sex_composition' | 'breeds' | 'needs_category_per_animal'>,
	sheet: Pick<EntryOrderReceiptSheet, 'weighing_mode' | 'reference_mode'>
) => ({
	mixed: order.sex_composition === 'MIXED',
	needsCategory: order.needs_category_per_animal,
	severalBreeds: order.breeds.length > 1,
	averaged: sheet.weighing_mode === 'AVERAGE',
	written: sheet.reference_mode !== 'CODE'
});

export type Ing03Layout = ReturnType<typeof ing03LayoutOf>;

export type Ing03ColumnKey =
	| 'n'
	| 'caravana'
	| 'cat'
	| 'sexo_m'
	| 'sexo_h'
	| 'raza'
	| 'pelaje'
	| 'lote'
	| 'ec'
	| 'peso'
	| 'ojo'
	| 'oreja'
	| 'aplomo';

export interface Ing03Column {
	key: Ing03ColumnKey;
	label: string;
	/** Second line of the heading ("10 dígitos", "1 a 5 (opc.)"). */
	sub?: string;
	center?: boolean;
	/** A box to mark with an X. */
	box?: boolean;
	/** Boxes that share one heading: SEXO (X) or LESIÓN AL ARRIBO (X). */
	group?: 'sex' | 'finding';
	/** Share of the grid, in percent, once solved. */
	width: number;
}

interface ColumnSpec extends Omit<Ing03Column, 'width'> {
	minMm: number;
	maxMm: number;
	/** How much of the room left it takes, relative to the others. */
	grow: number;
}

/** Usable width of an A4 page with the sheet's margins, in mm. */
const PRINTABLE_MM = { portrait: 192, landscape: 281 } as const;

/** Ten handwritten digits: ~3.5 mm each plus margins. */
const CARAVAN_MIN_MM = 42;

const specsOf = (model: Ing03SheetModel): ColumnSpec[] => {
	const { needsCategory, mixed, needsBreed, written, lots, averaged } = model;
	const letters = model.categories
		.flatMap((c) => c.breeds.map((b) => b.letter))
		.filter((l): l is string => l != null);
	const specs: ColumnSpec[] = [
		{ key: 'n', label: '#', minMm: 8, maxMm: 10, grow: 0, center: true },
		{ key: 'caravana', label: 'Caravana', sub: '10 dígitos', minMm: CARAVAN_MIN_MM, maxMm: 52, grow: 0.6 }
	];

	if (needsCategory) {
		specs.push(
			written
				? { key: 'cat', label: 'Categoría', minMm: 24, maxMm: 44, grow: 1.4 }
				: {
						key: 'cat',
						label: 'Cat.',
						sub: model.categories.map((c) => c.position).join(' / '),
						minMm: 12,
						maxMm: 16,
						grow: 0.15,
						center: true
					}
		);
	}

	if (mixed) {
		specs.push(
			{ key: 'sexo_m', label: 'M', minMm: 9.5, maxMm: 12, grow: 0.1, center: true, box: true, group: 'sex' },
			{ key: 'sexo_h', label: 'H', minMm: 9.5, maxMm: 12, grow: 0.1, center: true, box: true, group: 'sex' }
		);
	}

	if (needsBreed) {
		specs.push(
			...(written
				? [
						{ key: 'raza' as const, label: 'Raza', minMm: 22, maxMm: 38, grow: 1.2 },
						{ key: 'pelaje' as const, label: 'Pelaje', minMm: 18, maxMm: 34, grow: 1 }
					]
				: [
						{
							key: 'raza' as const,
							label: 'Raza',
							sub: letters.length > 0 ? `${letters[0]}–${letters[letters.length - 1]}` : undefined,
							minMm: 12,
							maxMm: 16,
							grow: 0.15,
							center: true
						}
					])
		);
	}

	if (lots.length > 0) {
		specs.push({
			key: 'lote',
			label: 'Lote',
			sub: `L1–L${lots.length}`,
			minMm: 15,
			maxMm: 22,
			grow: 0.35,
			center: true
		});
	}

	specs.push({ key: 'ec', label: 'Est. Corp.', sub: '1 a 5 (opc.)', minMm: 14, maxMm: 20, grow: 0.35, center: true });

	if (!averaged) specs.push({ key: 'peso', label: 'Peso', sub: 'kg (opc.)', minMm: 19, maxMm: 30, grow: 0.7 });

	specs.push(
		{ key: 'ojo', label: 'Ojo', minMm: 10, maxMm: 13, grow: 0.1, center: true, box: true, group: 'finding' },
		{ key: 'oreja', label: 'Oreja', minMm: 11, maxMm: 14, grow: 0.1, center: true, box: true, group: 'finding' },
		{ key: 'aplomo', label: 'Aplomo', minMm: 12, maxMm: 15, grow: 0.1, center: true, box: true, group: 'finding' }
	);

	return specs;
};

/**
 * The grid's columns with their widths: every column starts at what a handwritten value needs and
 * the room left goes to the fields people write (never to a column the system does not keep).
 */
const solve = (specs: ColumnSpec[], printableMm: number): { columns: Ing03Column[]; fits: boolean } => {
	const sized = specs.map((spec) => ({ ...spec, mm: spec.minMm }));
	const base = sized.reduce((sum, c) => sum + c.mm, 0);
	let extra = Math.max(0, printableMm - base);

	for (let pass = 0; pass < 5 && extra > 0.5; pass++) {
		const growing = sized.filter((c) => c.grow > 0 && c.mm < c.maxMm - 0.1);
		const weight = growing.reduce((sum, c) => sum + c.grow, 0);

		if (weight <= 0) break;

		let used = 0;
		growing.forEach((c) => {
			const add = Math.min(extra * (c.grow / weight), c.maxMm - c.mm);
			c.mm += add;
			used += add;
		});
		extra -= used;

		if (used < 0.1) break;
	}

	if (extra > 0.2) {
		const targets = sized.filter((c) => c.key !== 'n');
		const weights = targets.map((c) => (c.box ? 0.5 : c.key === 'caravana' ? 1.2 : 1.5));
		const total = weights.reduce((a, b) => a + b, 0);
		targets.forEach((c, i) => (c.mm += extra * (weights[i] / total)));
	}

	const totalMm = sized.reduce((sum, c) => sum + c.mm, 0);

	return {
		columns: sized.map(({ minMm: _min, maxMm: _max, grow: _grow, mm, ...column }) => ({
			...column,
			width: (mm / totalMm) * 100
		})),
		fits: base <= printableMm
	};
};

/** The grid of the sheet for its orientation. */
export const ing03ColumnsOf = (model: Ing03SheetModel, landscape: boolean): Ing03Column[] =>
	solve(specsOf(model), landscape ? PRINTABLE_MM.landscape : PRINTABLE_MM.portrait).columns;

/**
 * Whether the sheet goes out portrait — the comfortable one on a clipboard at the chute: every column
 * keeps the room a handwritten value needs. Only when it does not, landscape.
 */
export const ing03FitsPortrait = (model: Ing03SheetModel): boolean => solve(specsOf(model), PRINTABLE_MM.portrait).fits;

/** The one line of instructions above the grid. */
export const ing03InstructionsOf = (model: Ing03SheetModel): string =>
	[
		model.identifying
			? 'Escribir 10 dígitos de CARAVANA de cada animal ya ingresado'
			: 'Escribir 10 dígitos de CARAVANA',
		'Completar sólo columnas habilitadas arriba',
		model.averaged ? 'Anotar el PESO PROMEDIO arriba' : null,
		'Marcar X en lesiones',
		// Identifying head already received there are none of more: a grey line is just spare.
		model.identifying ? 'Vacío = queda sin identificar • Grises = libres.' : 'Vacío = no llegó • Grises = de más.'
	]
		.filter(Boolean)
		.join(' • ');
