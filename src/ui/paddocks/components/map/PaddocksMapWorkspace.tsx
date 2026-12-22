import { useCallback, useMemo, useState } from 'react';
import { Box, Skeleton } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { usePaddockBoundaries } from '@/features/paddocks/hooks/usePaddockBoundaries';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import FieldMap from '@/components/field-map/FieldMap';
import FieldMapFitBounds from '@/components/field-map/FieldMapFitBounds';
import FieldMapLocateControls from '@/components/field-map/FieldMapLocateControls';
import { REFERENCE_FIELD } from '@/components/field-map/fitToBounds';
import { LEGEND_WIDTH, MAP_HEIGHT } from './mapCardSx';
import PaddockBoundariesLayer from './PaddockBoundariesLayer';
import PaddocksMapToolbar, { PaddocksMapMode } from './PaddocksMapToolbar';
import BoundaryEditPanel from './edit/BoundaryEditPanel';
import DiscardDrawingDialog from './edit/DiscardDrawingDialog';
import { PaddockMapLayer, paintOf } from './view/paddockPaint';
import PaddocksMapViewMode from './view/PaddocksMapViewMode';

/** A change that waits for the producer to discard an unsaved drawing. */
type PendingChange = { mode: PaddocksMapMode; paddockId: number | null };

/**
 * Orchestrator of the Paddocks map (lazy, with MapLibre, Terra Draw and turf): reads outlines and
 * paddocks, frames the field and switches between seeing and editing the outlines.
 */
export default function PaddocksMapWorkspace() {
	const canEdit = useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const boundariesQuery = usePaddockBoundaries();
	const paddocksQuery = usePaddocks(false);
	const { data: overview, isLoading: loadingOccupancy } = usePaddockOccupancy();
	const [mode, setMode] = useState<PaddocksMapMode>('view');
	const [layer, setLayer] = useState<PaddockMapLayer>('occupancy');
	const [labels, setLabels] = useState(true);
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const [editState, setEditState] = useState({ dirty: false, hiddenPaddockId: null as number | null });
	const [pending, setPending] = useState<PendingChange | null>(null);

	const boundaries = useMemo(() => boundariesQuery.data?.boundaries ?? [], [boundariesQuery.data]);
	const paddocks = useMemo(() => paddocksQuery.data ?? [], [paddocksQuery.data]);
	const activePaddocks = useMemo(() => paddocks.filter((p) => p.isActive), [paddocks]);

	const occupancyById = useMemo(() => new Map((overview?.paddocks ?? []).map((p) => [p.id, p])), [overview]);
	const paints = useMemo(
		() => new Map(boundaries.map((b) => [b.paddockId, paintOf(occupancyById.get(b.paddockId), layer)])),
		[boundaries, occupancyById, layer]
	);

	const apply = useCallback(
		({ mode: nextMode, paddockId }: PendingChange) => {
			// Roads and names hide while drawing and come back to see the field (MP6).
			if (nextMode !== mode) setLabels(nextMode === 'view');

			setMode(nextMode);
			setSelectedId(paddockId);
			setEditState({ dirty: false, hiddenPaddockId: null });
		},
		[mode]
	);

	const request = useCallback(
		(change: PendingChange) => (mode === 'edit' && editState.dirty ? setPending(change) : apply(change)),
		[mode, editState.dirty, apply]
	);

	const changeMode = (next: PaddocksMapMode) => {
		// What was being looked at is what gets edited, as long as it can be (DI2).
		const keep = next === 'edit' && activePaddocks.some((p) => p.id === selectedId) ? selectedId : null;
		request({ mode: next, paddockId: next === 'view' ? selectedId : keep });
	};

	const selectOnMap = useCallback(
		(paddockId: number) => {
			if (mode === 'view') setSelectedId(paddockId);
			else if (activePaddocks.some((p) => p.id === paddockId)) request({ mode, paddockId });
		},
		[mode, activePaddocks, request]
	);

	if (boundariesQuery.isLoading || paddocksQuery.isLoading || loadingOccupancy) {
		return (
			<Skeleton
				variant="rounded"
				height={MAP_HEIGHT}
				sx={{ borderRadius: '8px' }}
			/>
		);
	}

	const selectedPaddock = paddocks.find((p) => p.id === selectedId) ?? null;
	const showsState = mode === 'view' && overview !== undefined;
	const drawnCount = boundaries.filter((b) => b.isActive).length;
	const coverage =
		drawnCount < activePaddocks.length
			? `${drawnCount} de ${activePaddocks.length} potreros dibujados${drawnCount === 0 && canEdit ? '. Entrá a «Editar contornos» para dibujarlos sobre la foto.' : ''}`
			: null;
	const drawing = mode === 'edit' && editState.hiddenPaddockId !== null;

	return (
		<Box>
			<PaddocksMapToolbar
				mode={mode}
				onModeChange={changeMode}
				canEdit={canEdit}
				coverage={mode === 'view' ? coverage : null}
				labels={labels}
				onLabelsChange={setLabels}
			/>
			<FieldMap
				center={REFERENCE_FIELD}
				height={MAP_HEIGHT}
				labels={labels}
			>
				<FieldMapFitBounds
					bbox={boundariesQuery.data?.bbox ?? null}
					coveredLeft={LEGEND_WIDTH}
				/>
				<PaddockBoundariesLayer
					boundaries={boundaries}
					selectedPaddockId={selectedId}
					paints={showsState ? paints : undefined}
					hiddenPaddockId={drawing ? editState.hiddenPaddockId : null}
					onSelect={drawing ? undefined : selectOnMap}
				/>
				<FieldMapLocateControls />
				{mode === 'view' && overview && (
					<PaddocksMapViewMode
						boundaries={boundaries}
						paddock={selectedPaddock}
						overview={overview}
						occupancyById={occupancyById}
						layer={layer}
						onLayerChange={setLayer}
						onSelect={setSelectedId}
					/>
				)}
				{mode === 'edit' && (
					<BoundaryEditPanel
						paddocks={activePaddocks}
						boundaries={boundaries}
						selectedPaddockId={selectedId}
						onSelect={(paddockId) => request({ mode, paddockId })}
						onFinish={() => apply({ mode, paddockId: null })}
						onStateChange={setEditState}
					/>
				)}
			</FieldMap>
			<DiscardDrawingDialog
				open={pending !== null}
				onKeep={() => setPending(null)}
				onDiscard={() => {
					if (pending) apply(pending);

					setPending(null);
				}}
			/>
		</Box>
	);
}
