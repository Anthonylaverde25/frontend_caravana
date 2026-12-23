import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Box, Skeleton, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { Permission } from '@/core/access/permissions';
import { destinationNotice, isReadyToGraze } from '@/core/paddocks/domain/rules/paddockMapRules';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { useCan } from '@/features/access/useCan';
import { usePaddockBoundaries } from '@/features/paddocks/hooks/usePaddockBoundaries';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import FieldMap from '@/components/field-map/FieldMap';
import FieldMapFitBounds from '@/components/field-map/FieldMapFitBounds';
import FieldMapFoldedCredits from '@/components/field-map/FieldMapFoldedCredits';
import FieldMapLocateControls from '@/components/field-map/FieldMapLocateControls';
import { REFERENCE_FIELD } from '@/components/field-map/fitToBounds';
import PaddockBoundariesLayer from './PaddockBoundariesLayer';
import PaddocksMapHeader, { PaddocksMapMode } from './PaddocksMapHeader';
import XimonMapBar from './XimonMapBar';
import BoundaryEditPanel from './edit/BoundaryEditPanel';
import DiscardDrawingDialog from './edit/DiscardDrawingDialog';
import MapMoveArrow from './move/MapMoveArrow';
import { usePaddocksMapMove } from './move/usePaddocksMapMove';
import KeepPaddockInView from './view/KeepPaddockInView';
import PaddockMapLegend from './view/PaddockMapLegend';
import PaddockMapPills from './view/PaddockMapPills';
import { PaddockMapLayer, paintOf } from './view/paddockPaint';
import PaddocksMapSidePanel from './view/PaddocksMapSidePanel';

/** A change that waits for the producer to discard an unsaved drawing. */
type PendingChange = { mode: PaddocksMapMode; paddockId: number | null };

/** The question bar and its margin, at the bottom of the map: the field is framed above it. */
const XIMON_BAR_HEIGHT = 70;

interface PaddocksMapWorkspaceProps {
	layoutToggle: ReactNode;
	leading?: ReactNode;
}

/**
 * Orchestrator of the Paddocks map (lazy, with MapLibre, Terra Draw and turf): reads outlines and
 * paddocks, frames the field and switches between seeing and editing the outlines.
 */
export default function PaddocksMapWorkspace({ layoutToggle, leading }: PaddocksMapWorkspaceProps) {
	const can = useCan();
	const canEdit = can(Permission.SETTINGS_LIVESTOCK_WRITE);
	const isNarrow = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));
	const boundariesQuery = usePaddockBoundaries();
	const paddocksQuery = usePaddocks(false);
	const { data: overview, isLoading: loadingOccupancy } = usePaddockOccupancy();
	const [mode, setMode] = useState<PaddocksMapMode>('view');
	const [layer, setLayer] = useState<PaddockMapLayer>('occupancy');
	const [labels, setLabels] = useState(true);
	const [searchParams] = useSearchParams();
	// «Ver en el mapa» of a paddock page opens the map on it.
	const [selectedId, setSelectedId] = useState<number | null>(() => Number(searchParams.get('paddock')) || null);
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

	const moving = usePaddocksMapMove(occupancyById);
	const { move, tap, cancel: cancelMove } = moving;

	const apply = useCallback(
		({ mode: nextMode, paddockId }: PendingChange) => {
			// Roads and names hide while drawing and come back to see the field (MP6).
			if (nextMode !== mode) setLabels(nextMode === 'view');

			cancelMove();
			setMode(nextMode);
			setSelectedId(paddockId);
			setEditState({ dirty: false, hiddenPaddockId: null });
		},
		[mode, cancelMove]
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
			if (mode === 'view' && move) tap(paddockId);
			else if (mode === 'view') setSelectedId(paddockId);
			else if (activePaddocks.some((p) => p.id === paddockId)) request({ mode, paddockId });
		},
		[mode, move, tap, activePaddocks, request]
	);

	if (boundariesQuery.isLoading || paddocksQuery.isLoading || loadingOccupancy) {
		return (
			<Skeleton
				variant="rectangular"
				sx={{ flex: 1 }}
			/>
		);
	}

	const selectedPaddock = paddocks.find((p) => p.id === selectedId) ?? null;
	const showsState = mode === 'view' && overview !== undefined;
	const drawnCount = boundaries.filter((b) => b.isActive).length;
	const drawing = mode === 'edit' && editState.hiddenPaddockId !== null;
	const readyCount = (overview?.paddocks ?? []).filter(isReadyToGraze).length;
	const totalHa = activePaddocks.reduce((sum, p) => sum + Number(p.areaHa ?? 0), 0);
	const summary = [
		drawnCount < activePaddocks.length
			? `${drawnCount} de ${activePaddocks.length} en el mapa`
			: `${drawnCount} en el mapa`,
		drawnCount === 0 && canEdit && mode === 'view' ? 'dibujalos desde ⋯, «Editar contornos»' : null,
		totalHa > 0 ? formatHa(String(totalHa)) : null,
		overview ? `${readyCount} ${readyCount === 1 ? 'listo' : 'listos'} para entrar` : null
	]
		.filter(Boolean)
		.join(' · ');

	// While a batch moves, the paddock in question is its destination, or its origin until there is one.
	const focusedId = move ? (move.toId ?? move.batch?.fromId ?? move.fromPaddockId) : selectedId;
	const boundaryOf = (paddockId: number | null | undefined) => boundaries.find((b) => b.paddockId === paddockId);
	const destination = move?.batch && move.toId ? occupancyById.get(move.toId) : undefined;
	const destinationBoundary = destination && boundaryOf(destination.id);

	return (
		<>
			<PaddocksMapHeader
				mode={mode}
				onModeChange={changeMode}
				canEdit={canEdit}
				summary={summary}
				labels={labels}
				onLabelsChange={setLabels}
				layer={layer}
				onLayerChange={setLayer}
				onMoveBatch={overview && can(Permission.HERD_BATCHES_WRITE) ? () => moving.start() : null}
				leading={leading}
				layoutToggle={layoutToggle}
			/>
			<Box sx={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex' }}>
				<Box sx={{ flex: 1, minWidth: 0 }}>
					<FieldMap
						center={REFERENCE_FIELD}
						height="100%"
						labels={labels}
						square
						controlsBelow
					>
						<FieldMapFitBounds
							bbox={boundariesQuery.data?.bbox ?? null}
							coveredBottom={XIMON_BAR_HEIGHT}
						/>
						<PaddockBoundariesLayer
							boundaries={boundaries}
							selectedPaddockId={focusedId}
							paints={showsState ? paints : undefined}
							hiddenPaddockId={drawing ? editState.hiddenPaddockId : null}
							onSelect={drawing ? undefined : selectOnMap}
						/>
						<FieldMapFoldedCredits />
						<FieldMapLocateControls below />
						{showsState && (
							<>
								<PaddockMapPills
									boundaries={boundaries}
									occupancyById={occupancyById}
									layer={layer}
									selectedId={focusedId}
									onSelect={selectOnMap}
								/>
								<KeepPaddockInView
									paddockId={focusedId}
									centroid={boundaryOf(focusedId)?.centroid ?? null}
									coveredBelow={isNarrow}
								/>
								<PaddockMapLegend
									layer={layer}
									folded
									withUse
								/>
								<XimonMapBar />
							</>
						)}
						{showsState && move?.batch && destination && destinationBoundary && (
							<MapMoveArrow
								batchName={move.batch.name}
								heads={move.batch.heads}
								from={boundaryOf(move.batch.fromId)}
								to={destinationBoundary}
								alert={destinationNotice(destination).alert}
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
				</Box>
				{mode === 'view' && overview && (
					<PaddocksMapSidePanel
						boundaries={boundaries}
						paddock={selectedPaddock}
						overview={overview}
						occupancyById={occupancyById}
						moving={moving}
						onSelect={setSelectedId}
					/>
				)}
			</Box>
			<DiscardDrawingDialog
				open={pending !== null}
				onKeep={() => setPending(null)}
				onDiscard={() => {
					if (pending) apply(pending);

					setPending(null);
				}}
			/>
		</>
	);
}
