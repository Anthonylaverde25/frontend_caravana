import type { EntryOrder } from '../entities/EntryOrder';
import type { ReceivedAnimalPayload } from '../entities/EntryOrderPayloads';
import type { ReceptionRow, ReceptionTroopContext } from '../entities/ReceptionRow';
import { inheritedSexOf, needsCategoryPerAnimal } from './categoryLines';

/**
 * The caravan grid of a reception: a row per animal that arrived, written cell by cell or by
 * pasting a list, always with a blank row at the end to keep writing.
 */

/** What the grid needs from an order already saved. */
export const troopContextOf = (
	order: Pick<EntryOrder, 'sex_composition' | 'breeds' | 'categories' | 'min_weight' | 'max_weight'>
): ReceptionTroopContext => {
	const categories = order.categories.map((c) => ({ position: c.position, name: c.name, sex: c.sex }));

	return {
		isMixed: order.sex_composition === 'MIXED',
		breeds: order.breeds.map((b) => ({
			position: b.position,
			letter: b.letter,
			label: b.label,
			breedName: b.breed_name ?? b.label,
			colorName: b.color_name,
			categoryPosition: b.category_position ?? null
		})),
		categories,
		needsCategory: needsCategoryPerAnimal(categories, order.sex_composition),
		inheritedSex: inheritedSexOf(order.sex_composition),
		minWeight: order.min_weight,
		maxWeight: order.max_weight
	};
};

let nextKey = 1;

export const emptyRow = (caravana = ''): ReceptionRow => ({
	key: nextKey++,
	caravana,
	sex: '',
	said_sex: '',
	breed_position: '',
	category_position: '',
	breed_name: '',
	weight: '',
	body_condition: '',
	arrival_findings: []
});

const isBlank = (row: ReceptionRow): boolean =>
	row.caravana.trim() === '' &&
	row.sex === '' &&
	row.said_sex === '' &&
	row.breed_position === '' &&
	row.category_position === '' &&
	row.breed_name === '' &&
	row.weight === '' &&
	row.body_condition === '' &&
	row.arrival_findings.length === 0;

const hasTag = (row: ReceptionRow): boolean => row.caravana.trim() !== '';

const tagKey = (tag: string): string => tag.trim().toUpperCase();

/** The rows that will be sent; the server reports row errors by their index in this list. */
export const taggedRows = (rows: ReceptionRow[]): ReceptionRow[] => rows.filter(hasTag);

/** The grid always ends with one blank row: typing in it is how a caravan is added. */
const withTrailingBlank = (rows: ReceptionRow[]): ReceptionRow[] =>
	rows.length > 0 && isBlank(rows[rows.length - 1]) ? rows : [...rows, emptyRow()];

interface WrittenTag {
	caravana: string;
	sex: ReceptionRow['sex'];
}

const SEX_WORDS: Record<string, 'M' | 'H'> = { M: 'M', MACHO: 'M', H: 'H', HEMBRA: 'H' };

/**
 * The caravans of a pasted list. A line may carry the sex after the tag ("0331 H", "0331 macho");
 * otherwise every token is a tag.
 */
const parseTags = (text: string): WrittenTag[] =>
	text.split(/\r?\n/).flatMap((line): WrittenTag[] => {
		const tokens = line
			.split(/[\s,;\t]+/)
			.map((token) => token.trim())
			.filter(Boolean);
		const sex = tokens.length === 2 ? SEX_WORDS[tokens[1].toUpperCase()] : undefined;

		return sex ? [{ caravana: tokens[0], sex }] : tokens.map((caravana) => ({ caravana, sex: '' }));
	});

/**
 * The rows after writing on one of them. Several tags in the caravan cell (a pasted list) become
 * one row each, right after it, with their sex when the list carries it: the row's own when the
 * order asks it (`asksSex`), kept apart when the order fixes it.
 */
export const writeRow = (
	rows: ReceptionRow[],
	key: number,
	patch: Partial<ReceptionRow>,
	asksSex: boolean
): ReceptionRow[] => {
	const index = rows.findIndex((row) => row.key === key);

	if (index < 0) return rows;

	const tags = patch.caravana !== undefined ? parseTags(patch.caravana) : [];
	const next = [...rows];

	if (tags.length <= 1 && !tags[0]?.sex) {
		// A tag rewritten without a sex drops the one a previous line said.
		next[index] = { ...rows[index], ...patch, ...(patch.caravana !== undefined ? { said_sex: '' as const } : {}) };

		return withTrailingBlank(next);
	}

	const sexOfTag = (sex: ReceptionRow['sex'], keep: ReceptionRow['sex']) =>
		asksSex ? { sex: sex || keep, said_sex: '' as const } : { sex: '' as const, said_sex: sex };
	const known = new Set(rows.filter((row) => row.key !== key).map((row) => tagKey(row.caravana)));
	const [first, ...rest] = tags.filter((tag) => !known.has(tagKey(tag.caravana)) && known.add(tagKey(tag.caravana)));

	next[index] = {
		...rows[index],
		...patch,
		caravana: first?.caravana ?? '',
		...sexOfTag(first?.sex ?? '', rows[index].sex)
	};

	// The rest fill the blank rows below first (a grid laid out with a row per head), then new ones.
	let at = index + 1;
	rest.forEach((tag) => {
		while (at < next.length && !isBlank(next[at])) at += 1;

		const row = { ...emptyRow(tag.caravana), ...sexOfTag(tag.sex, '') };

		if (at < next.length) next[at] = { ...row, key: next[at].key };
		else next.push(row);

		at += 1;
	});

	return withTrailingBlank(next);
};

export const withoutRow = (rows: ReceptionRow[], key: number): ReceptionRow[] =>
	withTrailingBlank(rows.filter((row) => row.key !== key));

export type AssignableField = 'sex' | 'breed_position' | 'category_position';

/** Only over the caravans still blank, so nothing declared is overwritten. */
export const fillBlank = (
	rows: ReceptionRow[],
	field: AssignableField,
	value: ReceptionRow['sex'] | ReceptionRow['breed_position'],
	applies: (row: ReceptionRow) => boolean
): ReceptionRow[] =>
	rows.map((row) => (hasTag(row) && row[field] === '' && applies(row) ? { ...row, [field]: value } : row));

/** The tags read from a document that are not in the grid yet, once each. */
export const newTagsOf = (rows: ReceptionRow[], tags: string[]): string[] => {
	const known = new Set(taggedRows(rows).map((row) => tagKey(row.caravana)));

	return tags.map(tagKey).filter((tag) => tag !== '' && !known.has(tag) && known.add(tag));
};

/** Those tags in the blank rows, in order, and as new rows when there are no more. */
export const withTags = (rows: ReceptionRow[], tags: string[]): ReceptionRow[] => {
	const queue = [...tags];
	const next = rows.map((row) =>
		queue.length > 0 && isBlank(row) ? { ...row, caravana: queue.shift() as string } : row
	);

	return withTrailingBlank([...next, ...queue.map((tag) => emptyRow(tag))]);
};

/**
 * `count` rows to write in, laid out from the start like the sheet's blank lines, plus the trailing
 * blank one: blank rows past them go when the count drops. What was written is kept.
 */
export const laidOut = (rows: ReceptionRow[], count: number): ReceptionRow[] => {
	const missing = count + 1 - rows.length;

	if (missing > 0) return [...rows, ...Array.from({ length: missing }, () => emptyRow())];

	let end = rows.length;

	while (end > count + 1 && isBlank(rows[end - 1])) end--;

	return end < rows.length ? rows.slice(0, end) : rows;
};

export const rowCountsOf = (rows: ReceptionRow[]) => {
	const tagged = taggedRows(rows);
	const of = (matches: (row: ReceptionRow) => boolean) => tagged.filter(matches).length;

	return {
		total: tagged.length,
		male: of((row) => row.sex === 'M'),
		female: of((row) => row.sex === 'H'),
		blankSex: of((row) => row.sex === ''),
		blankBreed: of((row) => row.breed_position === ''),
		blankCategory: of((row) => row.category_position === ''),
		injured: of((row) => row.arrival_findings.length > 0),
		/** Rows with something written but no caravan: they are not sent. */
		untagged: rows.filter((row) => !hasTag(row) && !isBlank(row)).length
	};
};

const numberOrNull = (value: string): number | null => (value.trim() === '' ? null : Number(value.replace(',', '.')));

/** The category average a row takes when it was not weighed one by one, or null. */
export type AverageOfRow = (row: ReceptionRow) => number | null;

/**
 * The animals to send. An average is sent marked as such, never as a weighing of the animal, and a
 * sex said against the order's is sent as said: the server refuses it on that row.
 */
export const animalsOf = (rows: ReceptionRow[], averageOf?: AverageOfRow): ReceivedAnimalPayload[] =>
	taggedRows(rows).map((row) => {
		const own = numberOrNull(row.weight);
		const average = own === null ? (averageOf?.(row) ?? null) : null;

		return {
			caravana: row.caravana.trim(),
			sex: row.sex || row.said_sex || null,
			breed_position: row.breed_position === '' ? null : Number(row.breed_position),
			category_position: row.category_position === '' ? null : Number(row.category_position),
			weight: own ?? average,
			...(average !== null ? { weight_is_average: true } : {}),
			body_condition: numberOrNull(row.body_condition),
			arrival_findings: row.arrival_findings
		};
	});
