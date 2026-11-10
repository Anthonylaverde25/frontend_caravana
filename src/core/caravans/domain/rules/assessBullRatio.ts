/**
 * The bull ratio of a natural service: bulls per 100 exposed females. Carrillo recommends 3–4 %
 * on open range; the sheet accepts 2.5–4.5 % before warning.
 */
export const BULL_RATIO_RANGE = { min: 2.5, max: 4.5 } as const;

/**
 * - NONE: nothing to assess yet (no bulls or no females).
 * - OK: within the range.
 * - LOW: too few bulls for the females.
 * - HIGH: too many bulls, which fight among themselves. Only with two or more.
 * - SINGLE_BULL: above the range with one bull, the least a batch can have: nothing to warn.
 */
export type BullRatioLevel = 'NONE' | 'OK' | 'LOW' | 'HIGH' | 'SINGLE_BULL';

export interface BullRatioAssessment {
	ratio: number;
	level: BullRatioLevel;
	/** The warning to show, or null when there is none. */
	warning: string | null;
}

export function assessBullRatio(bullCount: number, femaleCount: number): BullRatioAssessment {
	const ratio = femaleCount === 0 ? 0 : Number(((bullCount / femaleCount) * 100).toFixed(1));

	if (bullCount === 0 || ratio === 0) return { ratio, level: 'NONE', warning: null };

	if (ratio < BULL_RATIO_RANGE.min) {
		return {
			ratio,
			level: 'LOW',
			warning:
				'Ratio bajo: según Carrillo (PDF Pág. 20, 166), se recomienda entre 3% y 4% para monta natural a campo.'
		};
	}

	if (ratio > BULL_RATIO_RANGE.max) {
		return bullCount >= 2
			? {
					ratio,
					level: 'HIGH',
					warning: `Ratio elevado: dotación de toros superior al ${BULL_RATIO_RANGE.max}%, puede provocar peleas excesivas entre reproductores.`
				}
			: { ratio, level: 'SINGLE_BULL', warning: null };
	}

	return { ratio, level: 'OK', warning: null };
}

/** Chip colour of a ratio: green within range, amber when it warns, neutral otherwise. */
export function bullRatioChipColor(level: BullRatioLevel): 'default' | 'success' | 'warning' {
	if (level === 'OK') return 'success';

	if (level === 'LOW' || level === 'HIGH') return 'warning';

	return 'default';
}
