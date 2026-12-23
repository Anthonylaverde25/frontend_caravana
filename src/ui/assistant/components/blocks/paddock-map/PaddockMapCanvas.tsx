import { useMemo, useState } from 'react';
import { Alert, Skeleton } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockMapBlock, PaddockMapItem } from '@/core/assistant/domain/AssistantTypes';
import { useCan } from '@/features/access/useCan';
import { usePaddockBoundaries } from '@/features/paddocks/hooks/usePaddockBoundaries';
import FieldMap from '@/components/field-map/FieldMap';
import FieldMapFitBounds from '@/components/field-map/FieldMapFitBounds';
import FieldMapFoldedCredits from '@/components/field-map/FieldMapFoldedCredits';
import { REFERENCE_FIELD } from '@/components/field-map/fitToBounds';
import { LEGEND_WIDTH } from '@/ui/paddocks/components/map/mapCardSx';
import PaddockBoundariesLayer from '@/ui/paddocks/components/map/PaddockBoundariesLayer';
import MapLayerSwitch from '@/ui/paddocks/components/map/view/MapLayerSwitch';
import PaddockMapLegend from '@/ui/paddocks/components/map/view/PaddockMapLegend';
import PaddockMapPills from '@/ui/paddocks/components/map/view/PaddockMapPills';
import { type PaddockMapLayer, type PaddockMapState, paintOf } from '@/ui/paddocks/components/map/view/paddockPaint';
import { useEntityDrawer } from '../../entity-drawer/EntityDrawerContext';

/** Opacity left to the paddocks the answer is not about. */
const DIMMED = 0.12;

const toState = (item: PaddockMapItem): PaddockMapState => ({
	kind: item.kind,
	isOccupied: item.is_occupied,
	daysOccupied: item.days_occupied,
	daysResting: item.days_resting,
	restTargetDays: item.rest_target_days,
	effectiveRestTargetDays: item.effective_rest_target_days,
	heads: item.heads,
	headsPerHa: item.heads_per_ha
});

interface PaddockMapCanvasProps {
	block: PaddockMapBlock;
	height: number;
	compact: boolean;
}

/**
 * The map of an answer. The state comes frozen in the block, as the text beside it; the outlines are
 * read here with the user's session, because the location of the field never goes through the AI (RNF5).
 */
export default function PaddockMapCanvas({ block, height, compact }: PaddockMapCanvasProps) {
	const canView = useCan()(Permission.HERD_BATCHES_VIEW);
	const { data, isLoading, isError } = usePaddockBoundaries();
	const [layer, setLayer] = useState<PaddockMapLayer>(block.layer);
	const drawer = useEntityDrawer();

	const stateById = useMemo(() => new Map(block.paddocks.map((p) => [p.id, toState(p)])), [block.paddocks]);
	const boundaries = useMemo(
		() => (data?.boundaries ?? []).filter((b) => stateById.has(b.paddockId)),
		[data, stateById]
	);
	const highlighted = useMemo(
		() => boundaries.filter((b) => !block.highlighted_ids || block.highlighted_ids.includes(b.paddockId)),
		[boundaries, block.highlighted_ids]
	);
	const paints = useMemo(() => {
		const named = new Set(highlighted.map((b) => b.paddockId));

		return new Map(
			boundaries.map((b) => {
				const paint = paintOf(stateById.get(b.paddockId), layer);
				return [
					b.paddockId,
					named.has(b.paddockId) ? paint : { ...paint, opacity: Math.min(paint.opacity, DIMMED) }
				];
			})
		);
	}, [boundaries, highlighted, stateById, layer]);

	if (!canView) return <Alert severity="info">Tu rol no permite ver la ubicación de los potreros.</Alert>;

	if (isLoading) {
		return (
			<Skeleton
				variant="rounded"
				height={height}
				sx={{ borderRadius: '8px' }}
			/>
		);
	}

	if (isError) return <Alert severity="warning">No se pudieron leer los contornos de los potreros.</Alert>;

	if (boundaries.length === 0) {
		return <Alert severity="info">Los potreros de esta respuesta ya no están dibujados en el mapa.</Alert>;
	}

	const openPaddock = (paddockId: number) =>
		drawer?.openEntity({
			kind: 'paddock',
			id: paddockId,
			label: boundaries.find((b) => b.paddockId === paddockId)?.name
		});

	return (
		<FieldMap
			center={REFERENCE_FIELD}
			height={height}
		>
			<FieldMapFitBounds
				bbox={data?.bbox ?? null}
				coveredLeft={compact ? 0 : LEGEND_WIDTH}
			/>
			{compact && <FieldMapFoldedCredits />}
			<PaddockBoundariesLayer
				boundaries={boundaries}
				selectedPaddockId={null}
				paints={paints}
				onSelect={openPaddock}
			/>
			<PaddockMapPills
				boundaries={highlighted}
				occupancyById={stateById}
				layer={layer}
				selectedId={null}
				onSelect={openPaddock}
			/>
			<MapLayerSwitch
				value={layer}
				onChange={setLayer}
			/>
			<PaddockMapLegend
				layer={layer}
				folded={compact}
			/>
		</FieldMap>
	);
}
