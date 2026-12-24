import { useMemo } from 'react';
import type { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { standingCrop } from '@/core/paddocks/domain/rules/paddockMapRules';
import { waterLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import PaddockMapPill, { PaddockPill, PillMark } from './PaddockMapPill';
import { PaddockMapLayer, PaddockMapState, pillLine, shortPillLine } from './paddockPaint';
import { CENTERED, usePillFit } from './usePillFit';

interface PaddockMapPillsProps {
	boundaries: PaddockBoundary[];
	occupancyById: Map<number, PaddockMapState>;
	layer: PaddockMapLayer;
	selectedId: number | null;
	onSelect: (paddockId: number) => void;
}

function markOf(paddock: PaddockMapState | undefined): PillMark {
	if (!paddock || paddock.kind === 'PEN') return 'neutral';

	if (paddock.isOccupied) return 'occupied';

	return standingCrop(paddock) ? 'crop' : 'free';
}

/** A label per outline with what the layer tells: heads and days, the load, or its use. */
export default function PaddockMapPills({
	boundaries,
	occupancyById,
	layer,
	selectedId,
	onSelect
}: PaddockMapPillsProps) {
	const pills = useMemo<PaddockPill[]>(
		() =>
			boundaries.map((boundary) => {
				const paddock = occupancyById.get(boundary.paddockId);

				return {
					paddockId: boundary.paddockId,
					name: boundary.name,
					line: pillLine(paddock, layer),
					shortLine: shortPillLine(paddock, layer),
					mark: markOf(paddock),
					water: paddock?.waterlogging ? waterLabel(paddock.waterlogging) : null,
					centroid: boundary.centroid,
					areaHa: Number(boundary.measuredAreaHa)
				};
			}),
		[boundaries, occupancyById, layer]
	);
	const fit = usePillFit(pills, selectedId);

	return (
		<>
			{pills.map((pill) => (
				<PaddockMapPill
					key={pill.paddockId}
					pill={pill}
					selected={pill.paddockId === selectedId}
					fit={fit.get(pill.paddockId) ?? CENTERED}
					onSelect={onSelect}
				/>
			))}
		</>
	);
}
