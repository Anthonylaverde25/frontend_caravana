import type { BatchCategoryCount } from '@/core/batches/domain/entities/BatchOverview';
import {
	BatchWeighingEntry,
	CageGroupInput,
	RegisterBatchWeighingPayload,
	ShrunkCondition,
	WeighingRowSex,
	WeighingType,
	WeighingTypeCode
} from '@/core/weighing/domain/entities/Weighing';
import { summarizeCageGroups } from '@/core/weighing/domain/services/cageGroups';
import { localToday } from '@/ui/exit-orders/components/exitOrderFormat';

export interface CageGroupRow {
	key: number;
	/** Which category went on this cage. Empty until chosen, in a batch of several. */
	categoryKey: string;
	headCount: string;
	gross: string;
	tare: string;
}

export interface BatchWeighingFormState {
	type: WeighingTypeCode;
	date: string;
	time: string;
	shrunkCondition: ShrunkCondition;
	shrinkPct: string;
	employeeId: number | null;
	completedByEmployeeId: number | null;
	observations: string;
	/** BY_CATEGORY entry: kg per head by category. An empty one keeps the weights of its animals. */
	averages: Record<string, string>;
	/**
	 * Off for the usual case: the scale is zeroed before each load and shows the net kilos. On for
	 * a truck weighed full and empty, or a scale that was not zeroed.
	 */
	withTare: boolean;
	groups: CageGroupRow[];
}

export interface BatchWeighingFormErrors {
	date?: string;
	shrinkPct?: string;
	averages?: string;
	averageRows?: Record<string, string>;
	groups?: string;
	rows?: Record<number, string>;
}

let nextKey = 1;

export const emptyGroup = (categoryKey = ''): CageGroupRow => ({
	key: nextKey++,
	categoryKey,
	headCount: '',
	gross: '',
	tare: '0'
});

/** The operator's day: the UTC one is already tomorrow from 21:00 in Argentina. */
const today = localToday;

/**
 * A row of the sheet: a category of the batch, or in a paddock weighing a category of one batch (or
 * of several weighed together), which is why a row may bring its own key. A category of both sexes
 * comes one row per sex unless males and females were weighed together.
 */
export type WeighingSheetCategory = Omit<BatchCategoryCount, 'total_weight'> & {
	key?: string;
	sex?: WeighingRowSex | null;
};

export const categoryKey = (category: Pick<WeighingSheetCategory, 'category_id' | 'key'>) =>
	category.key ?? String(category.category_id ?? 'none');

export function initialBatchWeighingState(
	type?: WeighingType,
	activeEmployeeId: number | null = null
): BatchWeighingFormState {
	return {
		type: type?.code ?? 'BATCH_AVERAGE',
		date: today(),
		time: '',
		shrunkCondition: type?.default_shrunk_condition ?? 'FULL_WEIGHT',
		shrinkPct: '',
		employeeId: null,
		completedByEmployeeId: activeEmployeeId,
		observations: '',
		averages: {},
		withTare: false,
		groups: [emptyGroup()]
	};
}

/** A batch of one category leaves nothing to choose: every cage is of that category. */
export const rowCategoryKey = (row: CageGroupRow, categories: WeighingSheetCategory[]) =>
	categories.length === 1 ? categoryKey(categories[0]) : row.categoryKey;

export const toGroupInput = (row: CageGroupRow, categories: WeighingSheetCategory[]): CageGroupInput => {
	const category = categories.find((c) => categoryKey(c) === rowCategoryKey(row, categories));

	return {
		category_id: category?.category_id ?? null,
		...(category?.sex ? { sex: category.sex } : {}),
		head_count: Number(row.headCount) || 0,
		gross_weight: Number(row.gross) || 0,
		tare_weight: Number(row.tare) || 0
	};
};

/** The cages of each category of the batch, added up: what each one will receive. */
export const loadsByCategory = (form: BatchWeighingFormState, categories: WeighingSheetCategory[]) =>
	categories.map((category) => ({
		category,
		summary: summarizeCageGroups(
			form.groups
				.filter((row) => rowCategoryKey(row, categories) === categoryKey(category))
				.map((row) => toGroupInput(row, categories)),
			category.count
		)
	}));

/** The categories the operator gave an average to. */
export const filledCategories = (form: BatchWeighingFormState, categories: WeighingSheetCategory[]) =>
	categories.filter((c) => (form.averages[categoryKey(c)] ?? '').trim() !== '');

function validateAverages(
	form: BatchWeighingFormState,
	categories: WeighingSheetCategory[],
	errors: BatchWeighingFormErrors
) {
	const filled = filledCategories(form, categories);
	const rows: Record<string, string> = {};

	if (filled.length === 0) {
		errors.averages = 'Cargá el promedio de al menos una categoría.';
	}

	filled.forEach((category) => {
		const key = categoryKey(category);
		const average = Number(form.averages[key]);

		if (!(average > 0)) {
			rows[key] = 'El promedio tiene que ser mayor a 0 kg.';
		} else if (average > 1200) {
			rows[key] = 'Más de 1.200 kg/cab no es posible.';
		}
	});

	if (Object.keys(rows).length > 0) {
		errors.averageRows = rows;
	}
}

function validateLoads(
	form: BatchWeighingFormState,
	categories: WeighingSheetCategory[],
	errors: BatchWeighingFormErrors
) {
	const rows: Record<number, string> = {};

	form.groups.forEach((row, index) => {
		const g = toGroupInput(row, categories);

		if (rowCategoryKey(row, categories) === '') {
			rows[row.key] = `Jaula ${index + 1}: indicá la categoría.`;
		} else if (!Number.isInteger(g.head_count) || g.head_count < 1) {
			rows[row.key] = `Jaula ${index + 1}: indicá las cabezas.`;
		} else if (g.gross_weight <= 0) {
			rows[row.key] = `Jaula ${index + 1}: indicá ${form.withTare ? 'el bruto' : 'los kg'}.`;
		} else if (form.withTare && g.gross_weight <= g.tare_weight) {
			rows[row.key] = `Jaula ${index + 1}: el bruto tiene que superar la tara.`;
		}
	});

	if (form.groups.length === 0) {
		errors.groups = 'Cargá al menos una jaula.';
	}

	if (Object.keys(rows).length > 0) {
		errors.rows = rows;
	}
}

/** Validated on click: the button stays enabled and each faulty row is marked. */
export function validateBatchWeighing(
	form: BatchWeighingFormState,
	entry: BatchWeighingEntry,
	categories: WeighingSheetCategory[]
): BatchWeighingFormErrors {
	const errors: BatchWeighingFormErrors = {};

	if (!form.date) {
		errors.date = 'Indicá la fecha del pesaje.';
	} else if (form.date > today()) {
		errors.date = 'La fecha no puede ser futura.';
	}

	if (form.shrunkCondition === 'CALCULATED') {
		const pct = Number(form.shrinkPct);

		if (form.shrinkPct.trim() === '' || !(pct > 0 && pct < 30)) {
			errors.shrinkPct = 'Indicá el % de desbaste (entre 0 y 30).';
		}
	}

	if (entry === 'BY_CATEGORY') {
		validateAverages(form, categories, errors);
	} else {
		validateLoads(form, categories, errors);
	}

	return errors;
}

export const hasErrors = (errors: BatchWeighingFormErrors) => Object.keys(errors).length > 0;

export function toBatchWeighingPayload(
	batchId: number,
	form: BatchWeighingFormState,
	entry: BatchWeighingEntry,
	categories: WeighingSheetCategory[]
): RegisterBatchWeighingPayload {
	return {
		batch_id: batchId,
		weighing_type: form.type,
		weighing_date: form.date,
		weighing_time: form.time || null,
		shrunk_condition: form.shrunkCondition,
		shrink_pct: form.shrunkCondition === 'CALCULATED' ? Number(form.shrinkPct) : null,
		employee_id: form.employeeId,
		completed_by_employee_id: form.completedByEmployeeId,
		observations: form.observations.trim() || null,
		entry,
		...(entry === 'BY_CATEGORY'
			? {
					averages: filledCategories(form, categories).map((c) => ({
						category_id: c.category_id,
						...(c.sex ? { sex: c.sex } : {}),
						head_count: c.count,
						average_weight: Number(form.averages[categoryKey(c)])
					}))
				}
			: { groups: form.groups.map((row) => toGroupInput(row, categories)) })
	};
}
