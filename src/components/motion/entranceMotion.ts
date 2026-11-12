import { keyframes } from '@mui/system';
import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';

/**
 * Entrance motion shared across views: blocks slide in from the right while coming into focus,
 * one after another. Delays are computed from the block / cell / atom position, so a view only
 * declares where each element sits in the sequence.
 *
 * Two tempos:
 * - `relaxed`: welcome screens and boards (assistant, dashboard), where the entrance is part of the feel.
 * - `quick`: data screens that replace a skeleton (herd); the content must be readable almost at once,
 *   so steps and durations are short and everything settles in about half a second.
 */

export type EntranceTempo = 'relaxed' | 'quick';

interface TempoSpec {
	blockStepMs: number;
	cellStepMs: number;
	atomStepMs: number;
	blockDurationMs: number;
	atomDurationMs: number;
}

const TEMPOS: Record<EntranceTempo, TempoSpec> = {
	relaxed: { blockStepMs: 180, cellStepMs: 70, atomStepMs: 45, blockDurationMs: 700, atomDurationMs: 500 },
	quick: { blockStepMs: 70, cellStepMs: 35, atomStepMs: 25, blockDurationMs: 420, atomDurationMs: 320 }
};

const EASE_OUT_EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** Cells and atoms beyond this index enter together, so long grids and tables don't keep animating. */
const MAX_STAGGERED = 12;

const cascade = keyframes`
	from { opacity: 0; filter: blur(6px); transform: translateX(40px) scale(0.985); }
	to { opacity: 1; filter: none; transform: none; }
`;

/** Shorter travel and softer blur: at quick durations the relaxed distances read as a jump. */
const cascadeQuick = keyframes`
	from { opacity: 0; filter: blur(3px); transform: translateX(20px); }
	to { opacity: 1; filter: none; transform: none; }
`;

const cascadeAtom = keyframes`
	from { opacity: 0; transform: translateX(16px); }
	to { opacity: 1; transform: none; }
`;

const riseIn = keyframes`
	from { opacity: 0; transform: translateY(8px); }
	to { opacity: 1; transform: none; }
`;

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

export interface CascadePosition {
	block?: number;
	cell?: number;
	atom?: number;
	tempo?: EntranceTempo;
}

function delayMs({ block = 0, cell = 0, atom = 0, tempo = 'relaxed' }: CascadePosition): number {
	const spec = TEMPOS[tempo];
	return (
		block * spec.blockStepMs +
		Math.min(cell, MAX_STAGGERED) * spec.cellStepMs +
		Math.min(atom, MAX_STAGGERED) * spec.atomStepMs
	);
}

/** When a block entering at `position` has fully settled; lets a view stop animating after its entrance. */
export function cascadeEndMs(position: CascadePosition = {}): number {
	return delayMs(position) + TEMPOS[position.tempo ?? 'relaxed'].blockDurationMs;
}

/** A block entering in the cascade at the given position. */
export function cascadeSx(position: CascadePosition = {}): SystemStyleObject<Theme> {
	const tempo = position.tempo ?? 'relaxed';
	const frames = tempo === 'quick' ? cascadeQuick : cascade;

	return {
		animation: `${frames} ${TEMPOS[tempo].blockDurationMs}ms ${EASE_OUT_EXPO} ${delayMs(position)}ms backwards`,
		[REDUCED_MOTION]: { animation: 'none' }
	};
}

/** A small piece (line, row, item) entering in the cascade; lighter than a block, no blur. */
export function cascadeAtomSx(position: CascadePosition = {}): SystemStyleObject<Theme> {
	const tempo = position.tempo ?? 'relaxed';

	return {
		animation: `${cascadeAtom} ${TEMPOS[tempo].atomDurationMs}ms ${EASE_OUT_EXPO} ${delayMs(position)}ms backwards`,
		[REDUCED_MOTION]: { animation: 'none' }
	};
}

/**
 * Staggers descendants matching `selector` (e.g. `tbody > tr`) as atoms, starting after the
 * given block. Applied on a container, so presentational children need no changes.
 */
export function cascadeDescendantsSx(
	selector: string,
	startBlock: number,
	tempo: EntranceTempo = 'relaxed'
): SystemStyleObject<Theme> {
	const rules: Record<string, SystemStyleObject<Theme>> = {
		[`& ${selector}`]: cascadeAtomSx({ block: startBlock, atom: MAX_STAGGERED, tempo })
	};

	for (let index = 0; index < MAX_STAGGERED; index += 1) {
		rules[`& ${selector}:nth-of-type(${index + 1})`] = cascadeAtomSx({ block: startBlock, atom: index, tempo });
	}

	return rules as SystemStyleObject<Theme>;
}

/** A chat message appearing: short rise with fade. */
export const riseInSx: SystemStyleObject<Theme> = {
	animation: `${riseIn} 0.35s ease-out backwards`,
	[REDUCED_MOTION]: { animation: 'none' }
};
