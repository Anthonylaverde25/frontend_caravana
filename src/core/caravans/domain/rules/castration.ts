import type { CaravanSummary } from '../entities/CaravanSummary';
import type {
	CastrationCandidate,
	CastrationMethod,
	CastrationRecord,
	RegisterCastrationPayload
} from '../entities/Castration';
import { type EventRefusal, refusedAnimals, type RefusedAnimals } from './refusedAnimals';

export interface CastrationRow {
	caravanId: number;
	identification: string;
	visualTag: string | null;
	categoryCode: string;
	categoryName: string;
	ageMonths: number | null;
	checked: boolean;
	disabled: boolean;
	blockedReason: string | null;
	targetCategoryOptions: { id: number; code: string; name: string }[];
	targetCategoryId: number | null;
}

export const today = (): string => new Date().toISOString().slice(0, 10);

/**
 * Builds rows from batch castration candidates.
 */
export function buildRowsFromCandidates(candidates: CastrationCandidate[]): CastrationRow[] {
	return candidates.map((c) => ({
		caravanId: c.id,
		identification: c.identification,
		visualTag: c.visual_tag,
		categoryCode: c.category_code,
		categoryName: c.category_name,
		ageMonths: c.age_months,
		checked: c.preselected && !c.blocked_by,
		disabled: Boolean(c.blocked_by),
		blockedReason: c.blocked_by,
		targetCategoryOptions: c.target_category_options,
		targetCategoryId: c.default_target_category_id
	}));
}

/**
 * Builds rows from manually selected caravans (e.g. from the table selection bar).
 */
export function buildRowsFromSelectedCaravans(
	caravans: CaravanSummary[],
	candidateMap: Map<number, CastrationCandidate>
): CastrationRow[] {
	return caravans.map((c) => {
		const candidate = candidateMap.get(c.id);
		const isMale = c.sex === 'M';
		const isCastrated = c.castration_status === 'CASTRATED';
		let blockedReason: string | null = null;

		if (!isMale) {
			blockedReason = 'Sólo se castran machos';
		} else if (isCastrated) {
			blockedReason = 'Ya está castrado';
		} else if (candidate?.blocked_by) {
			blockedReason = candidate.blocked_by;
		}

		const disabled = Boolean(blockedReason);

		return {
			caravanId: c.id,
			identification: c.identification ?? c.label,
			visualTag: null,
			categoryCode: c.category ?? '',
			categoryName: c.category_name ?? c.category ?? '',
			ageMonths: candidate?.age_months ?? null,
			checked: !disabled,
			disabled,
			blockedReason,
			targetCategoryOptions: candidate?.target_category_options ?? [],
			targetCategoryId: candidate?.default_target_category_id ?? null
		};
	});
}

/**
 * Assembles the payload to send to POST /caravans/castrations.
 */
export function buildCastrationPayload(
	rows: CastrationRow[],
	castratedOn: string,
	method: CastrationMethod | null,
	notes: string | null
): RegisterCastrationPayload {
	return {
		castrated_on: castratedOn,
		method: method || null,
		notes: notes?.trim() || null,
		items: rowsToCastrate(rows).map((r) => {
			const selectedOpt = r.targetCategoryOptions.find((opt) => opt.id === r.targetCategoryId);
			return {
				caravan_id: r.caravanId,
				target_category_id: r.targetCategoryOptions.length > 0 ? r.targetCategoryId : undefined,
				target_category_code: selectedOpt?.code ?? undefined
			};
		})
	};
}

/** The males marked to be castrated: the blocked ones never go. */
export const rowsToCastrate = (rows: CastrationRow[]): CastrationRow[] => rows.filter((r) => r.checked && !r.disabled);

/** What still blocks sending the load, with the toritos that miss the category they take. */
export function castrationProblem(rows: CastrationRow[], castratedOn: string): RefusedAnimals | null {
	if (!castratedOn) return { byAnimal: {}, general: ['La fecha de castración es obligatoria.'] };

	const checked = rowsToCastrate(rows);

	if (checked.length === 0) return { byAnimal: {}, general: ['Seleccioná al menos un animal para castrar.'] };

	const missing = checked.filter((row) => row.targetCategoryOptions.length > 0 && !row.targetCategoryId);

	if (missing.length === 0) return null;

	return {
		byAnimal: Object.fromEntries(missing.map((row) => [row.caravanId, ['Elegí la categoría de destino']])),
		general: ['Hay toritos sin categoría de destino seleccionada.']
	};
}

/** What the server objected to: on each male of the table, and what is said above it. */
export function castrationRefusal(refusal: EventRefusal, sent: RegisterCastrationPayload): RefusedAnimals {
	const { byAnimal, general } = refusedAnimals(
		refusal.fieldErrors,
		/^items\.(\d+)\./,
		(index) => sent.items[index]?.caravan_id
	);

	return { byAnimal, general: general.length > 0 ? general : [refusal.reason ?? 'Error al registrar castración.'] };
}

/** Whether voiding the castration gives the animal back its category of torito. */
export const returnsToTorito = (
	castration: CastrationRecord | null | undefined,
	categoryCode: string | null | undefined
): boolean =>
	Boolean(castration?.from_category_name?.toUpperCase().includes('TORITO')) ||
	categoryCode?.toUpperCase() === 'NOVILLITO';
