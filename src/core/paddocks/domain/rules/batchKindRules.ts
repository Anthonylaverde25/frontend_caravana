import type { BatchKind } from '../entities/PaddockOccupancy';

/** The general type, that most batches of Cría have: it says nothing of the batch. */
const GENERAL_TYPE = 'OPERATIONAL';

/** "Recría · Vientres de Reposición", or only "Cría" for a batch of the general type; null when nothing is known. */
export const batchKindLabel = ({ activityName, typeCode, typeName }: BatchKind): string | null =>
	[activityName, typeCode === GENERAL_TYPE ? null : typeName].filter(Boolean).join(' · ') || null;
