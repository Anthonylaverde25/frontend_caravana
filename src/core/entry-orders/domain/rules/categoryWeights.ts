import type { CategoryLine, ReceptionRow, ReceptionTroopContext } from '../entities/ReceptionRow';
import { admitsSex } from './categoryLines';

/** One by one, in the grid's weight column, or with one average per category and sex. */
export type WeighingChoice = 'INDIVIDUAL' | 'BY_CATEGORY';

/** A category of the troop and a sex it admits: what one average weight is given to. */
export interface WeightGroup {
	key: string;
	label: string;
}

/** A line whose sex is unknown admits both. */
const admits = (line: CategoryLine, sex: 'M' | 'H') => line.sex == null || admitsSex(line, sex);

const keyOf = (position: number, sex: 'M' | 'H') => `${position}:${sex}`;

/** One group per category and sex: a calf of each sex is weighed apart (ternero / ternera). */
export const weightGroupsOf = (troop: ReceptionTroopContext): WeightGroup[] => {
	const sexes: ('M' | 'H')[] = troop.inheritedSex ? [troop.inheritedSex] : ['M', 'H'];
	const sexLabel = (sex: 'M' | 'H') => (sexes.length === 1 ? '' : sex === 'M' ? ' · machos' : ' · hembras');

	return troop.categories.flatMap((line) =>
		sexes
			.filter((sex) => admits(line, sex))
			.map((sex) => ({
				key: keyOf(line.position, sex),
				label: `${line.name ?? `Categoría ${line.position}`}${sexLabel(sex)}`
			}))
	);
};

/** The group of a row: its sex (or the troop's) and its category (or the only one that sex admits). */
export const weightGroupOfRow = (row: ReceptionRow, troop: ReceptionTroopContext): string | null => {
	const sex = row.sex || troop.inheritedSex;

	if (!sex) return null;

	if (row.category_position !== '') return keyOf(Number(row.category_position), sex);

	const lines = troop.categories.filter((line) => admits(line, sex));

	return lines.length === 1 ? keyOf(lines[0].position, sex) : null;
};

/** The average written for a group, or null while it is not a weight. */
export const averageWritten = (value: string | undefined): number | null => {
	const average = Number((value ?? '').replace(',', '.'));

	return Number.isFinite(average) && average > 0 ? average : null;
};
