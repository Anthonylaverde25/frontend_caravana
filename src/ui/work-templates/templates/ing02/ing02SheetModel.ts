import { printableBreedLetters } from '@/features/entry-orders/breedLetters';
import type { EntryOrder } from '@/features/entry-orders/types';

/** Category lines a blank sheet prints, read as categoria_N / cabezas_N / sexo_N… */
export const ING02_CATEGORY_LINES = 4;

/** Breed lines a blank sheet prints (A to F). */
export const ING02_BREED_LINES = 6;

/** What a Ternero line marks: all males, all females, or both ("Mixto"). */
export type Ing02CalfSex = 'M' | 'H' | 'MIXED';

/** A line of TROPA COMPRADA · CATEGORÍAS Y SEXO. */
export interface Ing02CategoryLine {
	position: number;
	name: string;
	heads: number | null;
	/** "Hembras": a category of one sex; null on a Ternero line, which marks its own. */
	fixedSex: string | null;
	/** The box marked on a Ternero line. */
	calfSex: Ing02CalfSex | null;
	/** Machos / Hembras of the line: the split of mixed calves, or all the line's head of a fixed sex. */
	males: number | null;
	females: number | null;
	/** The split is not this line's to say (a fixed sex, or calves of one sex): printed greyed. */
	splitMuted: boolean;
}

/** A line of RAZAS POR CATEGORÍA. */
export interface Ing02BreedLine {
	/** Only a category of two or more breeds carries one, the same as the ING-03. */
	letter: string | null;
	/** "2 · Vaquillona", or "Toda la tropa" for a breed without category. */
	category: string;
	wholeTroop: boolean;
	breed: string;
	color: string | null;
	heads: number | null;
}

/** The DESTINO band, in words and without composed codes ("1·M"). */
export interface Ing02Destination {
	tag: string;
	/** The tag is a decided destination (filled black), not one still to decide. */
	decided: boolean;
	rules: string[];
	note: string | null;
}

export interface Ing02SheetModel {
	categories: Ing02CategoryLine[];
	totalHeads: number;
	sexSummary: string;
	breeds: Ing02BreedLine[];
	destination: Ing02Destination;
	/** "≈ 3.700 kg": estimated weight by the head bought. */
	totalWeight: string | null;
	/** What an order from before 19/11/2026 still declares of the fields no longer asked. */
	legacy: string | null;
}

const kg = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });

const SEX_WORD = { M: 'Machos', H: 'Hembras' } as const;

/** Machos and hembras of the calves: the order keeps the troop's, the fixed lines say theirs. */
const calfSplitOf = (order: EntryOrder): { sex: Ing02CalfSex; males: number | null; females: number | null } => {
	const heads = (sex: 'M' | 'H' | 'BOTH') =>
		order.categories.filter((c) => c.sex === sex).reduce((sum, c) => sum + (c.head_count ?? 0), 0);
	const calves = heads('BOTH');

	if (order.sex_composition === 'MALE') return { sex: 'M', males: calves, females: null };

	if (order.sex_composition === 'FEMALE') return { sex: 'H', males: null, females: calves };

	if (order.male_count == null || order.female_count == null) return { sex: 'MIXED', males: null, females: null };

	const males = order.male_count - heads('M');
	const females = order.female_count - heads('H');

	if (males === calves) return { sex: 'M', males: calves, females: null };

	if (females === calves) return { sex: 'H', males: null, females: calves };

	return { sex: 'MIXED', males, females };
};

const sexSummaryOf = (order: EntryOrder): string => {
	if (order.sex_composition === 'MALE') return 'Todos machos';

	if (order.sex_composition === 'FEMALE') return 'Todas hembras';

	if (order.male_count != null && order.female_count != null) {
		return `${order.male_count} ${order.male_count === 1 ? 'macho' : 'machos'} y ${order.female_count} ${order.female_count === 1 ? 'hembra' : 'hembras'}`;
	}

	return 'Mixto · el sexo de cada ternero se anota al recibir';
};

const destinationOf = (order: EntryOrder, letters: Map<number, string | null>): Ing02Destination => {
	const transit = order.batch_name ?? `Tránsito ${order.code}`;
	const rules = order.destinations;

	if (rules.length === 0) {
		return {
			tag: 'DEFINIR AL RECIBIR',
			decided: false,
			rules: ['Se define al recibir cada DTE: lote único, por categoría, raza o sexo, o por animal en la manga.'],
			note: `Lo que quede sin lote propio al recibir entra a ${transit}.`
		};
	}

	const batches = new Set(rules.map((r) => r.batch.id));
	const whole = rules.every((r) => r.sex_scope === 'ALL' && r.breed_position == null);

	if (batches.size === 1 && whole && rules.length === order.categories.length && !order.needs_transit_batch) {
		return { tag: 'LOTE ÚNICO', decided: true, rules: [`Toda la tropa → ${rules[0].batch.name ?? `Lote #${rules[0].batch.id}`}`], note: null };
	}

	const bySex = rules.some((r) => r.sex_scope !== 'ALL');
	const byBreed = rules.some((r) => r.breed_position != null);
	const tag = bySex && byBreed ? 'RAZA Y SEXO' : byBreed ? 'POR RAZA' : bySex ? 'POR SEXO' : 'POR CATEGORÍA';
	const categoryName = (position: number) => order.categories.find((c) => c.position === position)?.name ?? `Categoría ${position}`;
	const breedName = (position: number) => {
		const breed = order.breeds.find((b) => b.position === position);
		const letter = letters.get(position);

		return `${letter ? `[${letter}] ` : ''}${breed?.label ?? ''}`;
	};

	return {
		tag,
		decided: true,
		rules: [...rules]
			.sort((a, b) => a.category_position - b.category_position || (a.breed_position ?? 0) - (b.breed_position ?? 0))
			.map((rule) => {
				const who = [
					`[${rule.category_position}] ${categoryName(rule.category_position)}`,
					rule.breed_position != null ? breedName(rule.breed_position) : null,
					rule.sex_scope !== 'ALL' ? SEX_WORD[rule.sex_scope] : null
				]
					.filter(Boolean)
					.join(' · ');

				return `${who} → ${rule.batch.name ?? `Lote #${rule.batch.id}`}`;
			}),
		note: order.needs_transit_batch ? `Lo que no tenga regla (otra categoría, raza o sexo) entra a ${transit}.` : null
	};
};

const legacyOf = (order: EntryOrder): string | null => {
	const yesNo = (value: boolean | null) => (value == null ? null : value ? 'SÍ' : 'NO');
	const range = order.min_weight != null || order.max_weight != null ? `${order.min_weight ?? '—'}–${order.max_weight ?? '—'} kg` : null;
	const parts = [
		order.auction_number ? `Subasta: ${order.auction_number}` : null,
		order.condition_label ? `Estado: ${order.condition_label}` : null,
		order.age_range ? `Edad: ${order.age_range}` : null,
		range ? `Rango de peso: ${range}` : null,
		yesNo(order.knows_to_eat) ? `Sabe comer: ${yesNo(order.knows_to_eat)}` : null,
		yesNo(order.tick_vaccinated) ? `Garrapata: ${yesNo(order.tick_vaccinated)}` : null
	].filter(Boolean);

	return parts.length > 0 ? parts.join(' · ') : null;
};

/**
 * What an ING-02 printed from an order says: the purchase as the screen declared it, by category
 * (each with its sex, only Ternero marks its own) and by breed of each category, lettered with the
 * same rule as the ING-03, and where the troop goes.
 */
export const ing02SheetModelOf = (order: EntryOrder): Ing02SheetModel => {
	const letters = printableBreedLetters(order);
	const calf = calfSplitOf(order);
	const categories = [...order.categories]
		.sort((a, b) => a.position - b.position)
		.map((category): Ing02CategoryLine => {
			const heads = category.head_count;

			if (category.sex === 'BOTH') {
				return {
					position: category.position,
					name: category.name ?? '',
					heads,
					fixedSex: null,
					calfSex: calf.sex,
					males: calf.males,
					females: calf.females,
					splitMuted: calf.sex !== 'MIXED'
				};
			}

			return {
				position: category.position,
				name: category.name ?? '',
				heads,
				fixedSex: category.sex === 'M' ? 'Machos' : category.sex === 'H' ? 'Hembras' : null,
				calfSex: null,
				males: category.sex === 'M' ? heads : null,
				females: category.sex === 'H' ? heads : null,
				splitMuted: true
			};
		});
	const categoryName = (position: number) => order.categories.find((c) => c.position === position)?.name ?? '';

	return {
		categories,
		totalHeads: order.head_count,
		sexSummary: sexSummaryOf(order),
		breeds: [...order.breeds]
			.sort((a, b) => (a.category_position ?? 0) - (b.category_position ?? 0) || a.position - b.position)
			.map((breed) => ({
				letter: letters.get(breed.position) ?? null,
				category: breed.category_position != null ? `${breed.category_position} · ${categoryName(breed.category_position)}` : 'Toda la tropa',
				wholeTroop: breed.category_position == null,
				breed: breed.breed_name ?? '',
				color: breed.color_name,
				heads: breed.head_count ?? null
			})),
		destination: destinationOf(order, letters),
		totalWeight: order.estimated_weight != null && order.head_count > 0 ? `≈ ${kg(order.estimated_weight * order.head_count)} kg` : null,
		legacy: legacyOf(order)
	};
};
