import type { CaravanSummary } from '../entities/CaravanSummary';
import type { DehorningCandidate, DehorningMethod, RegisterDehorningPayload } from '../entities/Dehorning';
import { type EventRefusal, refusedAnimals, type RefusedAnimals } from './refusedAnimals';

export interface DehorningRow {
	caravanId: number;
	label: string;
	visualTag: string | null;
	categoryCode: string | null;
	categoryName: string | null;
	isNursing: boolean;
	ageMonths: number | null;
	castrationLabel: string | null;
	preselected: boolean;
	disabledReason: string | null;
}

export const today = (): string => new Date().toISOString().slice(0, 10);

function castrationFallbackLabel(status: string | null | undefined): string | null {
	if (status === 'CASTRATED') return 'Castrado';

	if (status === 'INTACT') return 'Entero';

	return null;
}

export function indexDehorningCandidates(candidates: DehorningCandidate[]): Map<number, DehorningCandidate> {
	const map = new Map<number, DehorningCandidate>();
	candidates.forEach((candidate) => map.set(Number(candidate.id), candidate));

	return map;
}

export function toggleDehorningSelection(prev: Set<number>, caravanId: number): Set<number> {
	const next = new Set(prev);

	if (next.has(caravanId)) {
		next.delete(caravanId);
	} else {
		next.add(caravanId);
	}

	return next;
}

export function buildDehorningRowsFromCandidates(candidates: DehorningCandidate[]): DehorningRow[] {
	return candidates.map((c) => ({
		caravanId: Number(c.id),
		label: c.identification || c.caravan_number || c.tag_number || 'Cría sin caravana',
		visualTag: c.visual_tag ?? null,
		categoryCode: c.category_code ?? null,
		categoryName: c.category_name ?? null,
		isNursing: Boolean(c.is_nursing),
		ageMonths: c.age_months ?? null,
		castrationLabel: c.castration_status_label ?? castrationFallbackLabel(c.castration_status),
		preselected: c.preselected ?? true,
		disabledReason: null
	}));
}

export function buildDehorningRowsFromSelectedCaravans(
	caravans: CaravanSummary[],
	candidatesById?: Map<number, DehorningCandidate>
): DehorningRow[] {
	return caravans.map((caravan) => {
		const candidate = candidatesById?.get(Number(caravan.id));
		let disabledReason: string | null = null;

		if (caravan.sex !== 'M') {
			disabledReason = 'Sólo se descornan machos';
		} else if (caravan.dehorning_status === 'DEHORNED' || caravan.dehorning != null) {
			disabledReason = 'Ya está descornado';
		}

		return {
			caravanId: Number(caravan.id),
			label:
				caravan.identification ||
				candidate?.identification ||
				candidate?.caravan_number ||
				candidate?.tag_number ||
				'Cría sin caravana',
			visualTag: candidate?.visual_tag ?? null,
			categoryCode: candidate?.category_code ?? null,
			categoryName: candidate?.category_name ?? caravan.category_name ?? null,
			isNursing: Boolean(candidate?.is_nursing),
			ageMonths: candidate?.age_months ?? null,
			castrationLabel:
				candidate?.castration_status_label ??
				caravan.castration_status_label ??
				castrationFallbackLabel(candidate?.castration_status ?? caravan.castration_status),
			preselected: disabledReason === null && (candidate?.preselected ?? true),
			disabledReason
		};
	});
}

export function buildDehorningPayload(
	dehornedOn: string,
	method: DehorningMethod | '',
	notes: string,
	selectedRows: DehorningRow[]
): RegisterDehorningPayload {
	const trimmedNotes = notes.trim();
	return {
		dehorned_on: dehornedOn,
		method: method === '' ? null : method,
		notes: trimmedNotes.length > 0 ? trimmedNotes : null,
		items: selectedRows.map((row) => ({ caravan_id: row.caravanId }))
	};
}

/** What the server objected to: on each male of the table, and what is said above it when no row says it. */
export function dehorningRefusal(refusal: EventRefusal, submittedRows: DehorningRow[]): RefusedAnimals {
	const refused = refusedAnimals(
		refusal.fieldErrors,
		/^items\.(\d+)(?:\..+)?$/,
		(index) => submittedRows[index]?.caravanId
	);

	return refused.general.length === 0 && Object.keys(refused.byAnimal).length === 0
		? { ...refused, general: [refusal.reason || 'No se pudo registrar el descorne. Verificá los datos.'] }
		: refused;
}
