import { Stack } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import PaddockBullsMenu from '../bulls/PaddockBullsMenu';
import PaddockHeaderMenu from './PaddockHeaderMenu';
import { addBatchItems, wholePaddockItems } from './paddockMenuItems';
import PaddockServiceLine from './PaddockServiceLine';
import { waterloggingItems } from '../waterlogging/waterloggingRequests';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';

interface PaddockHeaderActionsProps {
	paddock: PaddockOccupancy;
	/** Batches that could be brought in: they are in no paddock today. */
	looseCount: number;
	canMove: boolean;
	canStartService: boolean;
	canWeigh: boolean;
	onNewBatch: () => void;
	onBringBatches: () => void;
	onReleaseBulls: () => void;
	onRotate: () => void;
	onWeigh: () => void;
	onRecordWater: (request: WaterloggingRequest) => void;
}

/** Everything done to the paddock, in one place and by kind: batches in, its bulls, the paddock itself. */
export default function PaddockHeaderActions({
	paddock,
	looseCount,
	canMove,
	canStartService,
	canWeigh,
	onNewBatch,
	onBringBatches,
	onReleaseBulls,
	onRotate,
	onWeigh,
	onRecordWater
}: PaddockHeaderActionsProps) {
	const batchItems = addBatchItems({ looseCount, canMove, onNewBatch, onBringBatches });
	const paddockItems = [
		...wholePaddockItems({ paddock, canMove, canWeigh, onRotate, onWeigh }),
		...waterloggingItems(paddock, canMove, onRecordWater)
	];

	return (
		<Stack
			direction="row"
			spacing={1}
			flexWrap="wrap"
			useFlexGap
			alignItems="center"
		>
			<PaddockHeaderMenu
				label="Agregar lote"
				icon="heroicons-outline:plus"
				items={batchItems}
			/>
			<PaddockServiceLine
				paddock={paddock}
				canRelease={canStartService}
				onRelease={onReleaseBulls}
			/>
			<PaddockBullsMenu
				paddock={paddock}
				canAct={canStartService}
			/>
			<PaddockHeaderMenu
				label="Potrero"
				icon="heroicons-outline:map"
				items={paddockItems}
			/>
		</Stack>
	);
}
