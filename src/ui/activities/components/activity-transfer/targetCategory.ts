import type { AnimalCategory } from '@/core/categories/domain/entities/AnimalCategory';
import { categoryOptions, optionKey, type CategoryOption } from '@/features/categories/categoryLabels';
import type { TransferAnimalRow } from './activityTransfer';

/**
 * The category an animal may take when it changes activity. Same rule as the backend's
 * CategoryTransitionPolicy for a management decision (not a load correction):
 *  - the category matches the sex;
 *  - a castrated male is never TORITO / TORO, and a whole one stays in the bull line
 *    (castrating is its own event, not a category change);
 *  - an animal never goes back in age (NOVILLO -> TERNERO, VACA -> VAQUILLONA).
 */

const BULL_CODES = ['TORITO', 'TORO'];
const STEER_CODES = ['NOVILLITO', 'NOVILLO'];

const STAGE: Record<string, number> = {
	TERNERO: 0,
	VAQUILLONA: 1,
	NOVILLITO: 1,
	TORITO: 1,
	VACA: 2,
	NOVILLO: 2,
	TORO: 2
};

const normalize = (code: string | null | undefined) => (code ?? '').trim().toUpperCase();

function goesBack(from: string | null, to: string): boolean {
	const a = STAGE[normalize(from)];
	const b = STAGE[normalize(to)];

	return a !== undefined && b !== undefined && b < a;
}

export const isSteerCode = (code: string | null | undefined) => STEER_CODES.includes(normalize(code));

/** The target categories offered to one animal, its current one first. */
export function targetOptions(categories: AnimalCategory[], row: TransferAnimalRow): CategoryOption[] {
	const codeOf = new Map(categories.map((c) => [c.id, normalize(c.code)]));

	return categoryOptions(categories, row.sex).filter((option) => {
		const code = codeOf.get(option.categoryId) ?? '';

		if (row.castration === 'CASTRATED' && BULL_CODES.includes(code)) return false;

		if (row.castration === 'INTACT' && STEER_CODES.includes(code)) return false;

		return !goesBack(row.categoryCode, code);
	});
}

export const currentKey = (row: TransferAnimalRow): string | null =>
	row.categoryId ? optionKey(row.categoryId, row.subcategoryId) : null;

/**
 * The category the animal would most likely take: a weaned calf grows into the next stage when its
 * line is known (female -> VAQUILLONA, castrated male -> NOVILLITO). Everything else keeps its
 * category. A male calf with no castration recorded keeps TERNERO: whether it is whole is a fact
 * only the producer declares.
 */
export function suggestedKey(categories: AnimalCategory[], row: TransferAnimalRow): string | null {
	const current = currentKey(row);

	if (normalize(row.categoryCode) !== 'TERNERO') return current;

	const nextCode = row.sex === 'H' ? 'VAQUILLONA' : row.castration === 'CASTRATED' ? 'NOVILLITO' : null;
	const next = nextCode ? categories.find((c) => normalize(c.code) === nextCode) : undefined;

	return next ? optionKey(next.id, null) : current;
}

/** What the status cell warns about the chosen target, if anything. */
export function targetWarning(
	categories: AnimalCategory[],
	row: TransferAnimalRow,
	key: string | undefined
): string | undefined {
	if (!key || row.castration !== 'NOT_RECORDED') return undefined;

	const categoryId = Number(key.split(':')[0]);
	const code = categories.find((c) => c.id === categoryId)?.code;

	return isSteerCode(code)
		? 'Sin castración registrada: pasa a novillito/novillo sólo si está castrado. Registrá la castración primero.'
		: undefined;
}
