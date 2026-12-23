import type { PaddockCover, PaddockLandUse } from '../entities/PaddockCover';
import { formatDate } from './paddockRules';

export const LAND_USES: PaddockLandUse[] = ['FORAGE', 'NATURAL', 'STUBBLE', 'CROP'];

export const LAND_USE_LABEL: Record<PaddockLandUse, string> = {
	FORAGE: 'Forraje para pastoreo',
	NATURAL: 'Campo natural',
	STUBBLE: 'Rastrojo',
	CROP: 'Cultivo para cosecha'
};

export const LAND_USE_HELP: Record<PaddockLandUse, string> = {
	FORAGE: 'Sembrado para que lo coman los animales.',
	NATURAL: 'El pasto que crece solo, sin sembrar.',
	STUBBLE: 'Lo que quedó después de cosechar.',
	CROP: 'Se deja crecer para cosecharlo.'
};

const SHORT_LABEL: Record<PaddockLandUse, string> = {
	FORAGE: 'Forraje',
	NATURAL: 'Campo natural',
	STUBBLE: 'Rastrojo',
	CROP: 'Cultivo'
};

/** "Avena blanca, Vicia"; empty without plants. */
export const forageNames = (cover: PaddockCover): string => cover.forages.map((f) => f.name).join(', ');

/** "Forraje para pastoreo · Avena blanca", or the short form for a table cell. */
export function coverLabel(cover: PaddockCover, short = false): string {
	const use = short ? SHORT_LABEL[cover.landUse] : cover.landUseLabel;
	const names = forageNames(cover);

	return names ? `${use} · ${names}` : use;
}

/** "desde el 10/03/2026", or that nobody knows since when. */
export const sinceText = (cover: PaddockCover): string =>
	cover.startedOn ? `desde el ${formatDate(cover.startedOn)}` : 'sin fecha de inicio';

/** Whether plants chosen for this use are taken as sown the day it starts, until told otherwise. */
export const sowsOnStart = (landUse: PaddockLandUse | null): boolean => landUse === 'FORAGE' || landUse === 'CROP';

/**
 * The sowing date proposed for a plant: the one it already had when it stays from the current use,
 * otherwise the start of the new one. Null when there is nothing to propose.
 */
export function proposedSowing(
	forageId: number,
	landUse: PaddockLandUse | null,
	startedOn: string | null,
	current: PaddockCover | null
): string | null {
	const kept = current?.forages.find((f) => f.forageId === forageId);

	if (kept) return kept.sownOn;

	return sowsOnStart(landUse) ? startedOn : null;
}
