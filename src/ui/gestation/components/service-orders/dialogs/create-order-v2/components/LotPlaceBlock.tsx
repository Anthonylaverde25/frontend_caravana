import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Stack, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import ServicePlaceChoiceField from '@/ui/gestation/components/service-place/ServicePlaceChoiceField';
import ServicePlaceSection from '@/ui/gestation/components/service-place/ServicePlaceSection';
import VerificationOutcome from '@/ui/gestation/components/service-verification/VerificationOutcome';
import VerificationQuestions from '@/ui/gestation/components/service-verification/VerificationQuestions';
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
	/** Several batches on the sheet: the questions say which one they are about. */
	named: boolean;
}

/**
 * «¿Dónde se hace el servicio?» of one batch of the sheet (Potreros H2). When it starts today, who
 * else would be with the bulls is asked in the confirmation, drawn there from here: the answers and
 * their review belong to this batch.
 */
export default function LotPlaceBlock({
	batch,
	batchId,
	startDate,
	endDate,
	maleIds,
	planned,
	visible,
	places,
	named
}: LotPlaceBlockProps) {
	const step = useServicePlaceStep({ enabled: !planned, batchId, startDate, endDate: endDate || undefined, maleIds });

	useEffect(() => {
		places.register(batchId, {
			validate: () => {
				if (!planned) return step.validatePlace();

				return step.place.mode === 'PADDOCK' && !step.place.paddockId ? 'Elegí el potrero del servicio.' : null;
			},
			validateAnswers: () => (planned ? null : step.validate()),
			payload: () =>
				planned ? (step.place.mode === 'PADDOCK' ? { paddock_id: step.place.paddockId } : {}) : step.payload(),
			takeServerErrors: (errors) => step.decisions.takeServerErrors(errors),
			summary: () => {
				if (!planned) return [];

				// Planned: only where; who else is there is reviewed when it starts.
				const chosen = step.place.mode === 'PADDOCK' ? step.chosenPaddockName : null;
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

	const questions =
		!planned && places.questionsSlot
			? createPortal(
					<Stack spacing={1.5}>
						{named && step.reading && (
							<Typography sx={{ fontSize: '0.875rem', fontWeight: 700 }}>
								{`${batch?.name ?? 'Lote'}${step.reading.paddock ? ` · ${step.reading.paddock.name}` : ''}`}
							</Typography>
						)}
						<VerificationQuestions
							reading={step.reading}
							placePaddockId={step.reading?.paddock?.id ?? null}
							decisions={step.decisions}
						/>
						<VerificationOutcome
							reading={step.reading}
							stale={step.stale}
						/>
					</Stack>,
					places.questionsSlot
				)
			: null;

	if (!visible) return questions;

	if (!planned) {
		return (
			<>
				<ServicePlaceSection step={step} />
				{questions}
			</>
		);
	}

	return (
		<ServicePlaceChoiceField
			value={step.place}
			onChange={step.choose}
			currentPaddockName={step.currentPaddockName ?? batch?.current_paddock?.name ?? null}
			error={step.placeError}
			allowUnregistered={false}
		/>
	);
}
