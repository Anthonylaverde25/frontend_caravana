import SalinityDialog from './SalinityDialog';
import WaterTableDialog from './WaterTableDialog';

/** What is measured of the water table; each one has its own day and its own record. */
export type WaterTableMeasure = 'depth' | 'salinity';

interface RecordMeasureDialogProps {
	paddock: { id: number; name: string };
	/** Null while nothing is being recorded. */
	measure: WaterTableMeasure | null;
	onClose: () => void;
}

/** The window to record a new depth or a new salinity, whichever was asked for. */
export default function RecordMeasureDialog({ paddock, measure, onClose }: RecordMeasureDialogProps) {
	if (measure === 'depth') {
		return (
			<WaterTableDialog
				paddock={paddock}
				reading={null}
				onClose={onClose}
			/>
		);
	}

	if (measure === 'salinity') {
		return (
			<SalinityDialog
				paddock={paddock}
				sample={null}
				onClose={onClose}
			/>
		);
	}

	return null;
}
