import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { CategoryOption } from '@/features/categories/categoryLabels';

/** Whether a batch receives a calf with a category option key ("categoryId" or "categoryId:subcategoryId"). */
type FitsIn = (batchId: number, calf: BirthHistoryRecord, key: string) => boolean;

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "2 machos y 1 hembra": the refused calves by sex, the split the operator sees at weaning. */
const bySex = (calves: BirthHistoryRecord[], joiner = ' y '): string => {
	const males = calves.filter((c) => c.calf_sex === 'M').length;
	const females = calves.filter((c) => c.calf_sex === 'H').length;
	const other = calves.length - males - females;

	return [
		males > 0 ? count(males, 'macho', 'machos') : null,
		females > 0 ? count(females, 'hembra', 'hembras') : null,
		other > 0 ? count(other, 'cría sin sexo', 'crías sin sexo') : null
	]
		.filter(Boolean)
		.join(joiner);
};

/**
 * Which batches can take which calves at weaning: a batch receives a calf when it accepts at least
 * one category the calf may take then (sex and castration, or the one it has). It only narrows what
 * the destination selectors offer; the server still checks the category each calf ends up with.
 */
export function calfReceivers(fitsIn: FitsIn, weaningOptionsOf: (calf: BirthHistoryRecord) => CategoryOption[]) {
	const receives = (batchId: number, calf: BirthHistoryRecord): boolean =>
		weaningOptionsOf(calf).some((o) => fitsIn(batchId, calf, o.key));

	const refusedBy = (batchId: number, calves: BirthHistoryRecord[]) => calves.filter((c) => !receives(batchId, c));

	/** Why every picked calf cannot go to this batch, or null when it takes all of them. */
	const refusalOfAll = (batchId: number, calves: BirthHistoryRecord[]): string | null => {
		const refused = refusedBy(batchId, calves);

		if (refused.length === 0) return null;

		return refused.length === calves.length
			? `No recibe ${calves.length === 1 ? 'esta cría' : `estas ${calves.length} crías`} (${bySex(refused)})`
			: `No recibe ${bySex(refused, ' ni ')} de las ${calves.length} crías marcadas`;
	};

	/** Among several destinations: refused only when it takes none; otherwise how many it takes. */
	const shareOf = (batchId: number, calves: BirthHistoryRecord[]): { refusal: string | null; note: string | null } => {
		const refused = refusedBy(batchId, calves).length;

		if (calves.length === 0 || refused === 0) return { refusal: null, note: null };

		return refused === calves.length
			? { refusal: 'No recibe ninguna de las crías marcadas', note: null }
			: { refusal: null, note: `Recibe ${calves.length - refused} de ${calves.length} crías` };
	};

	return { receives, refusalOfAll, shareOf };
}

export type CalfReceivers = ReturnType<typeof calfReceivers>;
