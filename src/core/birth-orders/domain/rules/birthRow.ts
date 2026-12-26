import type { BirthFieldPayload } from '../entities/BirthOrder';
import type { BirthRollValue } from '../entities/BirthRoll';

/** Something declared for this row: an outcome, or the N alone. */
export const isDeclared = (value: BirthRollValue): boolean => value.outcome !== '' || value.overdue;

/** What still blocks sending one row: said in plain words, before the server says it per cell. */
export const rowProblem = (value: BirthRollValue): string | null => {
	if (!isDeclared(value)) return null;

	if (!value.birthDate) {
		return value.outcome === '' ? 'falta la fecha en que se constató que no parió' : 'falta la fecha';
	}

	if (value.outcome !== 'LIVE') return null;

	if (value.calfSex === '') return 'falta el sexo de la cría';

	if (value.calfWeight.trim() !== '' && !(Number(value.calfWeight) > 0)) return 'el peso tiene que ser mayor a cero';

	if (value.calfWeight.trim() === '' && !value.calfNotWeighed) {
		return 'falta el peso al nacer (o marcá «Se pesa después»)';
	}

	return null;
};

const numberOrNull = (value: string): number | null => (value.trim() === '' ? null : Number(value));

/** What travels of one row: only what its result admits. */
export const toBirthFieldPayload = (caravanId: number, value: BirthRollValue): BirthFieldPayload => {
	const live = value.outcome === 'LIVE';
	// NM and M may carry the sex of the calf that died; only N carries no calf at all.
	const calved = value.outcome !== '';

	return {
		caravan_id: caravanId,
		outcome: value.outcome === '' ? null : value.outcome,
		overdue: value.overdue,
		calf_identification: live ? value.calfIdentification.trim() || null : null,
		calf_sex: calved && value.calfSex !== '' ? value.calfSex : null,
		calf_weight: live ? numberOrNull(value.calfWeight) : null,
		calf_not_weighed: live && value.calfWeight.trim() === '' && value.calfNotWeighed,
		calf_breed_id: live && value.calfBreedId !== '' ? value.calfBreedId : null,
		calf_color_id: live && value.calfColorId !== '' ? value.calfColorId : null,
		calf_teeth: live ? (numberOrNull(value.calfTeeth) ?? 0) : null,
		father_id: live && value.fatherId !== '' ? value.fatherId : null,
		birth_date: value.birthDate || null,
		observations: value.observations.trim() || null
	};
};
