import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { PaddockWaterlogging } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import RemoveWaterloggingDialog from './RemoveWaterloggingDialog';
import WaterGoneDialog from './WaterGoneDialog';
import WaterloggingDialog from './WaterloggingDialog';

/** What is being recorded about the water of a paddock. */
export type WaterloggingRequest = { paddock: Pick<PaddockOccupancy, 'id' | 'name' | 'areaHa'> } & (
	| { step: 'mark' | 'past' }
	| { step: 'correct' | 'gone' | 'remove'; water: PaddockWaterlogging }
);

interface WaterloggingDialogsProps {
	/** Null keeps every window closed. */
	request: WaterloggingRequest | null;
	onClose: () => void;
}

/** The windows of the water of a paddock, for every screen that shows it. */
export default function WaterloggingDialogs({ request, onClose }: WaterloggingDialogsProps) {
	if (!request) return null;

	const { paddock } = request;

	if (request.step === 'gone') {
		return (
			<WaterGoneDialog
				paddock={paddock}
				water={request.water}
				onClose={onClose}
			/>
		);
	}

	if (request.step === 'remove') {
		return (
			<RemoveWaterloggingDialog
				paddock={paddock}
				water={request.water}
				onClose={onClose}
			/>
		);
	}

	return (
		<WaterloggingDialog
			paddock={paddock}
			water={request.step === 'correct' ? request.water : null}
			ended={request.step === 'past' || (request.step === 'correct' && request.water.endedOn !== null)}
			onClose={onClose}
		/>
	);
}
