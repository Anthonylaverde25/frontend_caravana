import { useState } from 'react';
import type { PaddockWaterTableSalinity } from '@/core/paddocks/domain/entities/PaddockWaterTableSalinity';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { formatSalinity } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import {
	usePaddockWaterTableSalinity,
	useRemovePaddockWaterTableSalinity
} from '@/features/paddocks/hooks/usePaddockWaterTableSalinity';
import RemoveMeasurementDialog from '../water-table/RemoveMeasurementDialog';
import SalinityDialog from '../water-table/SalinityDialog';
import PaddockMeasurementsSection from './PaddockMeasurementsSection';

interface PaddockSalinitySectionProps {
	paddock: { id: number; name: string };
	canWrite: boolean;
}

type OpenDialog =
	| { step: 'save'; sample: PaddockWaterTableSalinity | null }
	| { step: 'remove'; sample: PaddockWaterTableSalinity };

/** «Salinidad»: how salty the water table was each time a sample was drawn. */
export default function PaddockSalinitySection({ paddock, canWrite }: PaddockSalinitySectionProps) {
	const { data, isLoading, isError } = usePaddockWaterTableSalinity(paddock.id);
	const { mutateAsync: remove, isPending } = useRemovePaddockWaterTableSalinity(paddock.id);
	const [dialog, setDialog] = useState<OpenDialog | null>(null);
	const samples = data?.samples ?? [];
	const byId = (id: number) => samples.find((sample) => sample.id === id);
	const close = () => setDialog(null);

	return (
		<PaddockMeasurementsSection
			title="Salinidad de la napa"
			valueLabel="Salinidad"
			readingLabel="Rango"
			recordLabel="Registrar salinidad"
			rows={samples.map((sample) => ({
				id: sample.id,
				day: sample.sampledOn,
				value: formatSalinity(sample.salinityDsM),
				reading: sample.levelLabel,
				notes: sample.notes
			}))}
			isLoading={isLoading}
			isError={isError}
			canWrite={canWrite}
			onRecord={() => setDialog({ step: 'save', sample: null })}
			onCorrect={(id) => setDialog({ step: 'save', sample: byId(id) })}
			onRemove={(id) => setDialog({ step: 'remove', sample: byId(id) })}
		>
			{dialog?.step === 'save' && (
				<SalinityDialog
					paddock={paddock}
					sample={dialog.sample}
					onClose={close}
				/>
			)}
			{dialog?.step === 'remove' && (
				<RemoveMeasurementDialog
					title="Borrar salinidad de la napa"
					message={`Se borra la salinidad de ${paddock.name} del ${formatDate(dialog.sample.sampledOn)}, de ${formatSalinity(dialog.sample.salinityDsM)}.`}
					pending={isPending}
					onRemove={() => remove(dialog.sample.id)}
					onClose={close}
				/>
			)}
		</PaddockMeasurementsSection>
	);
}
