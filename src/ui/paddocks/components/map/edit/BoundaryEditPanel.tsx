import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Paper, Stack } from '@mui/material';
import { useSnackbar } from 'notistack';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { previewWarnings, ringAreaHa } from '@/core/paddocks/domain/rules/boundaryGeometry';
import { useFieldMap } from '@/components/field-map/fieldMapContext';
import { mapCardSx } from '../mapCardSx';
import BoundaryAreaCard from './BoundaryAreaCard';
import BoundaryDrawingStep from './BoundaryDrawingStep';
import BoundaryEditSteps, { EditStep } from './BoundaryEditSteps';
import BoundaryMapBanner from './BoundaryMapBanner';
import BoundaryPaddockList from './BoundaryPaddockList';
import BoundarySelectedHeader from './BoundarySelectedHeader';
import BoundaryToolbar from './BoundaryToolbar';
import RemoveBoundaryDialog from './RemoveBoundaryDialog';
import { useBoundaryActions } from './useBoundaryActions';
import { MIN_POINTS, useBoundaryDrawing } from './useBoundaryDrawing';
import { useEditMapGuides } from './useEditMapGuides';

interface BoundaryEditPanelProps {
	/** Active paddocks (DI2). */
	paddocks: Paddock[];
	boundaries: PaddockBoundary[];
	selectedPaddockId: number | null;
	/** Asks the workspace to change the paddock; it confirms first when there is an unsaved drawing. */
	onSelect: (paddockId: number | null) => void;
	/** Saved, removed or cancelled: back to choosing, with nothing to confirm. */
	onFinish: () => void;
	/** Tells the workspace whether leaving now loses a drawing, and which outline the layer hides. */
	onStateChange: (state: { dirty: boolean; hiddenPaddockId: number | null }) => void;
}

/** Edit mode in three steps: choose a paddock, mark its corners, check and save the outline. */
export default function BoundaryEditPanel({
	paddocks,
	boundaries,
	selectedPaddockId,
	onSelect,
	onFinish,
	onStateChange
}: BoundaryEditPanelProps) {
	const map = useFieldMap();
	const drawing = useBoundaryDrawing(map);
	const { enqueueSnackbar } = useSnackbar();
	const [askRemove, setAskRemove] = useState(false);
	const [drawError, setDrawError] = useState<string | null>(null);

	const paddock = paddocks.find((p) => p.id === selectedPaddockId) ?? null;
	const saved = boundaries.find((b) => b.paddockId === selectedPaddockId) ?? null;
	const savedRef = useRef(saved);
	savedRef.current = saved;

	const { ready, ring, draft, phase, changed, clear, startDrawing, editRing } = drawing;

	const finish = useCallback(() => {
		clear();
		onFinish();
	}, [clear, onFinish]);
	const actions = useBoundaryActions(paddock, ring, finish);
	const { setError } = actions;

	useEditMapGuides(map, {
		paddockId: selectedPaddockId,
		savedRing: saved?.ring ?? null,
		onClickWithoutPaddock: () =>
			enqueueSnackbar('Primero elegí en el panel qué potrero vas a dibujar.', { variant: 'info' })
	});

	// A new paddock loads its outline once; a refetch while editing must not undo the drawing.
	useEffect(() => {
		if (!ready) return;

		setError(null);

		if (selectedPaddockId === null) clear();
		else if (savedRef.current) editRing(savedRef.current.ring);
		else startDrawing();
	}, [ready, selectedPaddockId, clear, editRing, startDrawing, setError]);

	useEffect(() => {
		onStateChange({
			dirty: phase !== 'idle' && changed,
			hiddenPaddockId: phase === 'idle' ? null : selectedPaddockId
		});
	}, [phase, changed, selectedPaddockId, onStateChange]);

	useEffect(() => setError(null), [ring, setError]);
	useEffect(() => setDrawError(null), [draft.points]);

	const others = useMemo(
		() =>
			boundaries
				.filter((b) => b.paddockId !== selectedPaddockId)
				.map((b) => ({ name: b.name, ring: b.ring, centroid: b.centroid })),
		[boundaries, selectedPaddockId]
	);
	const warnings = useMemo(
		() => (ring && paddock ? previewWarnings(ring, paddock.areaHa, others) : []),
		[ring, paddock, others]
	);

	const finishOutline = () => {
		if (!drawing.finishOutline()) setDrawError(`Marcá al menos ${MIN_POINTS} esquinas para cerrar el contorno.`);
	};

	const step: EditStep = !paddock ? 0 : phase === 'editing' ? 2 : 1;
	const banner = !paddock
		? 'Elegí en el panel qué potrero vas a dibujar'
		: step === 1
			? `Dibujando ${paddock.name}: clic en cada esquina`
			: `${paddock.name}: ajustá los puntos y guardá`;

	return (
		<>
			<BoundaryMapBanner text={banner} />
			<Paper
				elevation={1}
				sx={mapCardSx}
			>
				<Stack spacing={2}>
					<BoundaryEditSteps step={step} />
					{!paddock ? (
						<BoundaryPaddockList
							paddocks={paddocks}
							drawnIds={new Set(boundaries.map((b) => b.paddockId))}
							onChoose={onSelect}
						/>
					) : (
						<BoundarySelectedHeader
							name={paddock.name}
							onChange={() => onSelect(null)}
						/>
					)}
					{paddock && step === 1 && (
						<BoundaryDrawingStep
							draft={draft}
							error={drawError}
							onUndoPoint={drawing.undoPoint}
							onFinish={finishOutline}
							onCancel={finish}
						/>
					)}
					{paddock && step === 2 && (
						<>
							<BoundaryAreaCard
								measuredHa={ring ? ringAreaHa(ring) : null}
								declaredHa={paddock.areaHa}
								warnings={warnings}
								error={actions.error}
							/>
							<BoundaryToolbar
								hasSaved={!!saved}
								canUndo={drawing.canUndoEdit}
								pending={actions.saving}
								onUndo={drawing.undoEdit}
								onRedraw={startDrawing}
								onRemove={() => setAskRemove(true)}
								onCancel={finish}
								onSave={actions.submit}
							/>
						</>
					)}
				</Stack>
				<RemoveBoundaryDialog
					paddockName={askRemove ? (paddock?.name ?? null) : null}
					pending={actions.removing}
					onClose={() => setAskRemove(false)}
					onConfirm={async () => {
						await actions.confirmRemove();
						setAskRemove(false);
					}}
				/>
			</Paper>
		</>
	);
}
