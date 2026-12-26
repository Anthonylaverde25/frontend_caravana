import type { BirthRowError } from '../entities/BirthOrder';
import type { BirthCellError, BirthRollFemale } from '../entities/BirthRoll';

/** The columns of the PAR-01 sheet, as the server names them, and the cell each one is. */
const FIELD_BY_COLUMN: Record<string, BirthCellError['field']> = {
	caravana_madre: 'mother',
	resultado: 'outcome',
	caravana_cria: 'calfIdentification',
	sexo: 'calfSex',
	peso: 'calfWeight',
	raza: 'calfBreedId',
	pelaje: 'calfColorId',
	dientes: 'calfTeeth',
	father_id: 'fatherId',
	fecha_nacimiento: 'birthDate',
	observations: 'observations'
};

/** The refused cells, by the mother's caravan id. A row of a female not on screen is dropped. */
export const cellErrorsByFemale = (
	rows: BirthRowError[],
	females: BirthRollFemale[]
): Record<number, BirthCellError[]> => {
	const idByTag = new Map(females.map((f) => [f.identification.toUpperCase(), f.caravanId]));
	const result: Record<number, BirthCellError[]> = {};

	rows.forEach((row) => {
		const id = idByTag.get(row.caravana_madre.toUpperCase());

		if (id == null) return;

		result[id] = row.errors.map(({ field, message }) => ({
			field: field ? (FIELD_BY_COLUMN[field] ?? null) : null,
			message
		}));
	});

	return result;
};
