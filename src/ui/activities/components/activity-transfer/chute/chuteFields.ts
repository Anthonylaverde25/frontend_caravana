import type { RegisterAnimalFields } from '@/features/transfer-orders/types';

/**
 * What was measured at the chute for one animal, as typed. Every field starts empty and empty
 * means "no change": only what changed is written. The new category is not here: it is the
 * "Categoría destino" of the row.
 */
export interface ChuteDraft {
	weight?: string;
	teeth?: string;
	observations?: string;
}

/** Dentition as the sheet writes it. 8D is full mouth: the parser reads no separate "BL". */
export const TEETH_OPTIONS: { value: string; teeth: number; label: string }[] = [
	{ value: 'DL', teeth: 0, label: 'DL · Diente de leche' },
	{ value: '2D', teeth: 2, label: '2D' },
	{ value: '4D', teeth: 4, label: '4D' },
	{ value: '6D', teeth: 6, label: '6D' },
	{ value: '8D', teeth: 8, label: '8D · Boca llena' }
];

export const teethLabel = (teeth: number | null): string =>
	teeth == null ? '—' : (TEETH_OPTIONS.find((option) => option.teeth === teeth)?.value ?? `${teeth}D`);

/** Dentition only advances: a reading below the current one is not offered. */
export const teethOptionsFrom = (current: number | null) =>
	TEETH_OPTIONS.filter((option) => current == null || option.teeth > current);

export const parseWeight = (raw: string | undefined): number | null => {
	if (raw == null || raw.trim() === '') return null;

	const value = Number(raw.replace(',', '.'));

	return Number.isFinite(value) ? value : NaN;
};

/** Why a typed value cannot be sent, or null. */
export const chuteDraftError = (draft: ChuteDraft | undefined): string | null => {
	const weight = parseWeight(draft?.weight);

	if (weight !== null && (Number.isNaN(weight) || weight <= 0)) return 'El peso tiene que ser un número mayor a cero.';

	if (weight !== null && weight > 2000) return 'El peso no puede superar los 2000 kg.';

	return null;
};

/** The chute fields that travel for this animal: only what was typed and is valid. */
export const toChuteFields = (draft: ChuteDraft | undefined): RegisterAnimalFields => {
	if (!draft) return {};

	const fields: RegisterAnimalFields = {};
	const weight = parseWeight(draft.weight);

	if (weight !== null && !Number.isNaN(weight) && weight > 0 && weight <= 2000) fields.current_weight = weight;

	if (draft.teeth) fields.teeth = draft.teeth;

	if (draft.observations?.trim()) fields.observations = draft.observations.trim();

	return fields;
};
