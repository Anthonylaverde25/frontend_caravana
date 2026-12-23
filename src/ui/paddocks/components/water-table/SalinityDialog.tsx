import type { PaddockWaterTableSalinity } from '@/core/paddocks/domain/entities/PaddockWaterTableSalinity';
import {
	usePaddockWaterTableSalinity,
	useSavePaddockWaterTableSalinity
} from '@/features/paddocks/hooks/usePaddockWaterTableSalinity';
import MeasurementDialog from './MeasurementDialog';
import SalinityReference from './SalinityReference';

interface SalinityDialogProps {
	paddock: { id: number; name: string };
	/** The sample being corrected; null for a new one. */
	sample: PaddockWaterTableSalinity | null;
	onClose: () => void;
}

/** «Registrar salinidad»: the day the water was drawn, the value it gave and, if any, what was seen. */
export default function SalinityDialog({ paddock, sample, onClose }: SalinityDialogProps) {
	const { data } = usePaddockWaterTableSalinity(paddock.id);
	const { mutateAsync, isPending } = useSavePaddockWaterTableSalinity(paddock.id);

	return (
		<MeasurementDialog
			title={sample ? `Corregir salinidad de ${paddock.name}` : `Registrar salinidad de ${paddock.name}`}
			day={{ name: 'sampled_on', label: 'Fecha de la muestra', missing: 'Indicá qué día se sacó la muestra.' }}
			value={{
				name: 'salinity_ds_m',
				label: 'Salinidad',
				missing: 'Indicá la salinidad que dio la muestra.',
				unit: 'dS/m',
				hint: 'Lo que da el conductímetro o el laboratorio, en dS/m. Por ejemplo, 1,8.'
			}}
			initial={sample && { day: sample.sampledOn, value: sample.salinityDsM, notes: sample.notes }}
			help={data && <SalinityReference reference={data.reference} />}
			savedMessage={`Salinidad de ${paddock.name} guardada.`}
			failedMessage="No se pudo guardar la salinidad."
			pending={isPending}
			onSave={({ day, value, notes }) =>
				mutateAsync({ id: sample?.id ?? null, draft: { sampledOn: day, salinityDsM: value, notes } })
			}
			onClose={onClose}
		/>
	);
}
