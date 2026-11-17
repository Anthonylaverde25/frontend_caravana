import type { AxiosError } from 'axios';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import type {
	DehorningCandidate,
	DehorningMethod,
	RegisterDehorningPayload
} from '@/core/caravans/domain/entities/Dehorning';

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

export function mapDehorningErrors(
	err: unknown,
	submittedRows: DehorningRow[]
): { general: string[]; byCaravan: Record<number, string[]> } {
	const axiosErr = err as AxiosError<{ message?: string; errors?: Record<string, string[]> }>;
	const data = axiosErr?.response?.data;
	const errors = data?.errors;
	const general: string[] = [];
	const byCaravan: Record<number, string[]> = {};

	if (errors && typeof errors === 'object') {
		Object.entries(errors).forEach(([key, messages]) => {
			if (!Array.isArray(messages) || messages.length === 0) return;

			const match = /^items\.(\d+)(?:\..+)?$/.exec(key);

			if (match) {
				const row = submittedRows[Number(match[1])];

				if (row) {
					byCaravan[row.caravanId] = [...(byCaravan[row.caravanId] ?? []), ...messages];
					return;
				}
			}

			general.push(...messages);
		});
	}

	if (general.length === 0 && Object.keys(byCaravan).length === 0) {
		general.push(data?.message || 'No se pudo registrar el descorne. Verificá los datos.');
	}

	return { general, byCaravan };
}
