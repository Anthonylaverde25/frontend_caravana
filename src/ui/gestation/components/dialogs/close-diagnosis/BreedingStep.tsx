import { Stack } from '@mui/material';
import type { BatchOption } from '../../diagnosis-entry/DiagnosisEntryRow';
import BreedingStepSection from '../../breeding-step/BreedingStepSection';
import type { BreedingAnswersController } from '../../breeding-step/useBreedingAnswers';
import EmptiesDestinationFields from './EmptiesDestinationFields';
import type { ClosingDecisions, EmptiesGroup } from '@/core/service-orders/domain/rules/closing';

interface BreedingStepProps {
	breeding: BreedingAnswersController;
	/** The empties of these batches, when they are not decided with the bulls. */
	empties: EmptiesGroup[];
	decisions: ClosingDecisions;
	onDecisions: (patch: Partial<ClosingDecisions>) => void;
	destinationsFor: (femaleIds: number[]) => BatchOption[];
}

/** «Paso a Cría»: one block per Recría batch where the service left pregnant females. */
export default function BreedingStep({
	breeding,
	empties,
	decisions,
	onDecisions,
	destinationsFor
}: BreedingStepProps) {
	return (
		<Stack spacing={2}>
			{breeding.questions.map((question) => {
				const own = empties.filter((group) => group.batchId === question.batch_id);

				return (
					<BreedingStepSection
						key={question.batch_id}
						question={question}
						answers={breeding}
					>
						{own.length > 0 && (
							<EmptiesDestinationFields
								groups={own}
								targets={decisions.emptiesTargets}
								onChange={(emptiesTargets) => onDecisions({ emptiesTargets })}
								destinationsFor={destinationsFor}
							/>
						)}
					</BreedingStepSection>
				);
			})}
		</Stack>
	);
}
