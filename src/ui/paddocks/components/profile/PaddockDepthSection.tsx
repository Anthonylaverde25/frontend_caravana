import { useState } from 'react';
import type { PaddockWaterTableReading } from '@/core/paddocks/domain/entities/PaddockWaterTable';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { formatDepth, waterTableChange } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import { usePaddockWaterTable, useRemovePaddockWaterTable } from '@/features/paddocks/hooks/usePaddockWaterTable';
import RemoveMeasurementDialog from '../water-table/RemoveMeasurementDialog';
import WaterTableDialog from '../water-table/WaterTableDialog';
import PaddockMeasurementsSection from './PaddockMeasurementsSection';

interface PaddockDepthSectionProps {
	paddock: { id: number; name: string };
	canWrite: boolean;
}

type OpenDialog =
	| { step: 'save'; reading: PaddockWaterTableReading | null }
	| { step: 'remove'; reading: PaddockWaterTableReading };

/** «Profundidad»: how deep the water table was each time it was measured. */
export default function PaddockDepthSection({ paddock, canWrite }: PaddockDepthSectionProps) {
	const { data: readings = [], isLoading, isError } = usePaddockWaterTable(paddock.id);
	const { mutateAsync: remove, isPending } = useRemovePaddockWaterTable(paddock.id);
	const [dialog, setDialog] = useState<OpenDialog | null>(null);
	const byId = (id: number) => readings.find((reading) => reading.id === id);
	const close = () => setDialog(null);

	return (
		<PaddockMeasurementsSection
			title="Napa"
			valueLabel="Profundidad"
			readingLabel="Cambio"
			recordLabel="Registrar napa"
			rows={readings.map((reading) => ({
				id: reading.id,
				day: reading.measuredOn,
				value: formatDepth(reading.depthM),
				reading: waterTableChange(reading),
				notes: reading.notes
			}))}
			isLoading={isLoading}
			isError={isError}
			canWrite={canWrite}
			onRecord={() => setDialog({ step: 'save', reading: null })}
			onCorrect={(id) => setDialog({ step: 'save', reading: byId(id) })}
			onRemove={(id) => setDialog({ step: 'remove', reading: byId(id) })}
		>
			{dialog?.step === 'save' && (
				<WaterTableDialog
					paddock={paddock}
					reading={dialog.reading}
					onClose={close}
				/>
			)}
			{dialog?.step === 'remove' && (
				<RemoveMeasurementDialog
					title="Borrar medición de napa"
					message={`Se borra la medición de ${paddock.name} del ${formatDate(dialog.reading.measuredOn)}, de ${formatDepth(dialog.reading.depthM)}.`}
					pending={isPending}
					onRemove={() => remove(dialog.reading.id)}
					onClose={close}
				/>
			)}
		</PaddockMeasurementsSection>
	);
}
