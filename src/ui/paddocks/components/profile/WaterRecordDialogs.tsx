import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { formatDepth, formatSalinity } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import { useRemovePaddockWaterTable } from '@/features/paddocks/hooks/usePaddockWaterTable';
import { useRemovePaddockWaterTableSalinity } from '@/features/paddocks/hooks/usePaddockWaterTableSalinity';
import RemoveMeasurementDialog from '../water-table/RemoveMeasurementDialog';
import SalinityDialog from '../water-table/SalinityDialog';
import WaterTableDialog from '../water-table/WaterTableDialog';
import type { WaterRecord } from './waterRecords';

/** A measure to correct or to take out; the waterloggings have their own windows. */
export interface MeasureRequest {
	step: 'correct' | 'remove';
	record: Exclude<WaterRecord, { kind: 'FLOOD' }>;
}

interface WaterRecordDialogsProps {
	paddock: { id: number; name: string };
	request: MeasureRequest;
	onClose: () => void;
}

/** The window to correct or take out a depth or a salinity already recorded. */
export default function WaterRecordDialogs({ paddock, request, onClose }: WaterRecordDialogsProps) {
	const depth = useRemovePaddockWaterTable(paddock.id);
	const salinity = useRemovePaddockWaterTableSalinity(paddock.id);
	const { step, record } = request;

	if (record.kind === 'DEPTH') {
		return step === 'correct' ? (
			<WaterTableDialog
				paddock={paddock}
				reading={record.source}
				onClose={onClose}
			/>
		) : (
			<RemoveMeasurementDialog
				title="Borrar medición de napa"
				message={`Se borra la medición de ${paddock.name} del ${formatDate(record.day)}, de ${formatDepth(record.source.depthM)}.`}
				pending={depth.isPending}
				onRemove={() => depth.mutateAsync(record.source.id)}
				onClose={onClose}
			/>
		);
	}

	return step === 'correct' ? (
		<SalinityDialog
			paddock={paddock}
			sample={record.source}
			onClose={onClose}
		/>
	) : (
		<RemoveMeasurementDialog
			title="Borrar salinidad de la napa"
			message={`Se borra la salinidad de ${paddock.name} del ${formatDate(record.day)}, de ${formatSalinity(record.source.salinityDsM)}.`}
			pending={salinity.isPending}
			onRemove={() => salinity.mutateAsync(record.source.id)}
			onClose={onClose}
		/>
	);
}
