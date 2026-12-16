import { Stack } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import PaddockBullsMenu from '../bulls/PaddockBullsMenu';
import PaddockHeaderMenu, { type PaddockHeaderMenuItem } from './PaddockHeaderMenu';
import PaddockServiceLine from './PaddockServiceLine';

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
	onWeigh
}: PaddockHeaderActionsProps) {
	const several = paddock.batches.length > 1;

	const batchItems: PaddockHeaderMenuItem[] = [
		{ label: 'Nuevo lote', detail: 'Se crea en este potrero', icon: 'heroicons-outline:plus', onSelect: onNewBatch },
		...(looseCount > 0
			? [
					{
						label: `Traer lotes sin potrero (${looseCount})`,
						detail: 'Lotes que ya existen',
						icon: 'heroicons-outline:arrow-left-end-on-rectangle',
						onSelect: onBringBatches
					}
				]
			: [])
	];

	const paddockItems: PaddockHeaderMenuItem[] = [
		...(canMove && paddock.batches.length > 0
			? [
					{
						label: several ? 'Rotar completo' : 'Rotar',
						detail: several ? 'Todos los lotes a otro potrero' : 'El lote a otro potrero',
						icon: 'heroicons-outline:arrows-right-left',
						onSelect: onRotate
					}
				]
			: []),
		...(canWeigh && paddock.heads > 0
			? [
					{
						label: 'Pesar potrero',
						detail: 'Todos los lotes en una pasada',
						icon: 'heroicons-outline:scale',
						onSelect: onWeigh
					}
				]
			: [])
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
				items={canMove ? batchItems : []}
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
