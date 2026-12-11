import { useEffect } from 'react';
import { Divider, Stack } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import PlaceBullRatioNote from '@/ui/gestation/components/service-place/PlaceBullRatioNote';
import PlaceReviewPanel from '@/ui/gestation/components/service-place/PlaceReviewPanel';
import ServicePlaceChoiceField from '@/ui/gestation/components/service-place/ServicePlaceChoiceField';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import type { LotPlaces } from '../useLotPlaces';

interface LotPlaceBlockProps {
	batch: Batch | undefined;
	batchId: number;
	startDate: string;
	endDate: string;
	maleIds: number[];
	/** A future start: only the planned paddock is kept, the place is reviewed when it starts. */
	planned: boolean;
	/** Only the block of the tab on screen is drawn; every block stays mounted and registered. */
	visible: boolean;
	places: LotPlaces;
}

/**
 * «¿Dónde se hace el servicio?» of one batch of the sheet, and, when it starts today, the review of
 * that place with an answer per group, the same as «Iniciar servicio» (Potreros H2).
 */
export default function LotPlaceBlock({
	batch,
	batchId,
	startDate,
	endDate,
	maleIds,
	planned,
	visible,
	places
}: LotPlaceBlockProps) {
	const step = useServicePlaceStep({ enabled: !planned, batchId, startDate, endDate: endDate || undefined, maleIds });

	useEffect(() => {
		places.register(batchId, {
			validate: () => {
				if (!planned) return step.validate();

				return step.place.mode === 'PADDOCK' && !step.place.paddockId ? 'Elegí el potrero del servicio.' : null;
			},
			payload: () =>
				planned ? (step.place.mode === 'PADDOCK' ? { paddock_id: step.place.paddockId } : {}) : step.payload(),
			takeServerErrors: (errors) => {
				step.decisions.takeServerErrors(errors);
			},
			summary: () => {
				if (!planned) return step.summary.lines;

				// Planned: only where; who else is there is reviewed when it starts.
				const chosen = step.place.mode === 'PADDOCK' ? step.summary.chosenPaddockName : null;
				const current = step.place.mode === 'WHERE_BATCH_IS' ? (batch?.current_paddock?.name ?? null) : null;

				if (chosen) return [`El servicio se planifica en ${chosen}.`];

				return current ? [`El servicio se planifica en ${current}, donde está el lote.`] : [];
			}
		});
	});

	useEffect(() => () => places.register(batchId, null), [places, batchId]);

	// A planned order that once chose «sin registrar» goes back to where the batch is.
	useEffect(() => {
		if (planned && step.place.mode === 'UNREGISTERED') step.choose({ mode: 'WHERE_BATCH_IS' });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [planned]);

	if (!visible) return null;

	const currentName =
		step.currentPaddockName !== undefined
			? step.currentPaddockName
			: (batch?.current_paddock?.name ?? (planned ? null : undefined));

	return (
		<Stack spacing={2}>
			<ServicePlaceChoiceField
				value={step.place}
				onChange={step.choose}
				currentPaddockName={currentName}
				error={step.placeError}
				allowUnregistered={!planned}
			/>
			{!planned && (
				<>
					<Divider />
					<PlaceReviewPanel
						review={step.shownReview}
						isLoading={step.review.isLoading}
						decisions={step.decisions}
					/>
					<PlaceBullRatioNote exposure={step.exposure} />
				</>
			)}
		</Stack>
	);
}
