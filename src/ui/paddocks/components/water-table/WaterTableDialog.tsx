import type { PaddockWaterTableReading } from '@/core/paddocks/domain/entities/PaddockWaterTable';
import { useSavePaddockWaterTable } from '@/features/paddocks/hooks/usePaddockWaterTable';
import MeasurementDialog from './MeasurementDialog';

interface WaterTableDialogProps {
	paddock: { id: number; name: string };
	/** The reading being corrected; null for a new one. */
	reading: PaddockWaterTableReading | null;
	onClose: () => void;
}

/** «Registrar napa»: the day, how deep the water was and, if any, what was seen. */
export default function WaterTableDialog({ paddock, reading, onClose }: WaterTableDialogProps) {
	const { mutateAsync, isPending } = useSavePaddockWaterTable(paddock.id);

	return (
		<MeasurementDialog
			title={reading ? `Corregir napa de ${paddock.name}` : `Registrar napa de ${paddock.name}`}
			day={{ name: 'measured_on', label: 'Fecha de la medición', missing: 'Indicá qué día se midió.' }}
			value={{
				name: 'depth_m',
				label: 'Profundidad',
				missing: 'Indicá a cuántos metros está el agua.',
				unit: 'm',
				hint: 'Desde el suelo hasta el agua, en metros. Por ejemplo, 2,35.'
			}}
			initial={reading && { day: reading.measuredOn, value: reading.depthM, notes: reading.notes }}
			savedMessage={`Napa de ${paddock.name} guardada.`}
			failedMessage="No se pudo guardar la napa."
			pending={isPending}
			onSave={({ day, value, notes }) =>
				mutateAsync({ id: reading?.id ?? null, draft: { measuredOn: day, depthM: value, notes } })
			}
			onClose={onClose}
		/>
	);
}
