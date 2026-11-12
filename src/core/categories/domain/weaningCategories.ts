/**
 * The categories a calf may take when it is weaned (mirrors
 * App\Core\Services\CategoryTransitionPolicy::weaningRefusal): it stays a TERNERO or enters the stage
 * right after it. A female stays a vaquillona until she calves; VACA, NOVILLO and TORO are never
 * reached at weaning. A male takes the one its castration allows: a castrated calf becomes a
 * NOVILLITO, one without a recorded castration (entire) a TORITO.
 */
export const WEANING_CATEGORY_CODES = ['TERNERO', 'VAQUILLONA', 'NOVILLITO', 'TORITO'] as const;

/**
 * What one calf may become at weaning. Without the castration known (`null`, e.g. a selector for
 * every male), both male stages are offered and the backend decides calf by calf.
 */
export function weaningCategoryCodes(sex: 'M' | 'H' | null, isCastrated: boolean | null): readonly string[] {
	if (sex === 'H') return ['TERNERO', 'VAQUILLONA'];

	if (sex === 'M' && isCastrated !== null) return ['TERNERO', isCastrated ? 'NOVILLITO' : 'TORITO'];

	return WEANING_CATEGORY_CODES;
}

/** Whether a weaning category fits this calf: what the per-sex bar uses before applying it. */
export function fitsAtWeaning(code: string, sex: 'M' | 'H' | null, isCastrated: boolean | null): boolean {
	return weaningCategoryCodes(sex, isCastrated).includes(code);
}
