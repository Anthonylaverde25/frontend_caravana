import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import {
	OCCUPIED_LIMITS,
	occupiedStep,
	RestStage,
	restProgressLabel,
	restStageOf,
	standingCrop
} from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { WATER_COLOR } from '../../waterlogging/waterColor';

const NEUTRAL = '#64748B';
const REST_COLOR: Record<RestStage, string> = {
	NEW: '#5E8F57',
	RECOVERING: '#4D9A41',
	READY: '#047857',
	PAST: '#7C3AED'
};

/** State of a paddock as its sheet tells it: one large figure, what it means and the color of the whole sheet. */
export interface PaddockReading {
	color: string;
	figure: string;
	caption?: string;
	note?: string;
	/** How far it is, from 0 to 1; absent when days say nothing. */
	ratio?: number;
}

/** How long the paddock has been occupied, how far its rest is, or what takes it. */
export function readingOf(paddock: PaddockOccupancy | null): PaddockReading {
	if (!paddock) return { color: NEUTRAL, figure: 'Archivado' };

	if (paddock.kind === 'PEN') return { color: NEUTRAL, figure: paddock.isOccupied ? 'Ocupado' : 'Vacío' };

	if (paddock.isOccupied) {
		const days = paddock.daysOccupied ?? 0;
		const long = occupiedStep(days) === 2;

		return {
			color: long ? '#C2410C' : '#D97706',
			figure: days === 0 ? 'Ocupado' : daysLabel(days),
			caption: days === 0 ? 'desde hoy' : 'ocupado',
			// Once past the limit, the next action already asks to rotate.
			note: long || standingCrop(paddock) ? undefined : `Rotar después de ${OCCUPIED_LIMITS[1]}`,
			ratio: days / OCCUPIED_LIMITS[1]
		};
	}

	// Growing something to harvest: its days are not rest, so there is no bar.
	if (standingCrop(paddock)) return { color: '#0284C7', figure: 'Cultivo', caption: 'para cosecha' };

	// With water everywhere its rest does not make it ready.
	if (paddock.waterlogging?.extent === 'TOTAL') return { color: WATER_COLOR, figure: 'Anegado' };

	const stage = restStageOf(paddock);
	const { daysResting: days, effectiveRestTargetDays: target } = paddock;

	if (stage === null || days === null || target === null) {
		// Never used, or empty with no target: it can receive a batch.
		return { color: REST_COLOR.NEW, figure: restProgressLabel(paddock) };
	}

	const rested = stage === 'READY' || stage === 'PAST';

	return rested
		? {
				color: REST_COLOR[stage],
				figure: stage === 'PAST' ? 'Pasado' : 'Listo',
				caption: `descansó ${daysLabel(days)}`,
				note: `Objetivo ${daysLabel(target)}`,
				ratio: days / target
			}
		: {
				color: REST_COLOR[stage],
				figure: `${days} de ${daysLabel(target)}`,
				caption: 'de descanso',
				ratio: days / target
			};
}
