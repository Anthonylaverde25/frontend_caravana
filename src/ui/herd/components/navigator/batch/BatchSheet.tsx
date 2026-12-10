import { Box, ButtonBase, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { useBatchOverview } from '@/features/batches/hooks/useBatchOverview';
import SheetHeader from '../SheetHeader';
import BatchSheetActions from './BatchSheetActions';
import BatchSheetStats from './BatchSheetStats';
import BatchCaravansList from './BatchCaravansList';
import type { HerdNavigatorActions } from '../../../hooks/useHerdNavigatorActions';
import type { HerdCaravanDialogsState } from '../../../hooks/useHerdCaravanDialogs';

interface BatchSheetProps {
	batch: Batch;
	/** The paddock it grazes today, with its other batches; null when it is in none. */
	paddock: PaddockOccupancy | null;
	canMove: boolean;
	actions: HerdNavigatorActions;
	caravanDialogs: HerdCaravanDialogsState;
	onOpenPaddock: (paddockId: number) => void;
}

/** One batch: where it grazes (a link back to the paddock), its actions, four figures and every caravan. */
export function BatchSheet({ batch, paddock, canMove, actions, caravanDialogs, onOpenPaddock }: BatchSheetProps) {
	const { data: overview } = useBatchOverview(batch.id);
	const mates = paddock?.batches.filter((b) => b.id !== batch.id).map((b) => b.name) ?? [];
	const stay = paddock?.batches.find((b) => b.id === batch.id);
	const crumb = paddock
		? [paddock.name, formatHa(paddock.areaHa), stay ? `hace ${sinceLabel(stay.days ?? 0)}` : null]
				.filter(Boolean)
				.join(' · ')
		: 'Sin potrero';
	const facts = [batch.batch_type_name ?? null, mates.length ? `comparte potrero con ${mates.join(', ')}` : null];

	return (
		<Box>
			<SheetHeader
				actionsPlacement="below"
				overline={
					paddock ? (
						<ButtonBase
							onClick={() => onOpenPaddock(paddock.id)}
							sx={{
								gap: 0.5,
								fontSize: '0.75rem',
								fontWeight: 600,
								color: 'primary.main',
								borderRadius: '4px'
							}}
						>
							<FuseSvgIcon size={14}>heroicons-outline:map-pin</FuseSvgIcon>
							{crumb}
						</ButtonBase>
					) : (
						<Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>
							{crumb}
						</Typography>
					)
				}
				title={batch.name}
				subtitle={
					<>
						{batch.activity_name && (
							<Box
								component="span"
								sx={{ color: 'info.dark', fontWeight: 700, textTransform: 'uppercase' }}
							>
								{batch.activity_name}
							</Box>
						)}
						{facts
							.filter(Boolean)
							.map((f) => ` · ${f}`)
							.join('')}
					</>
				}
				actions={
					<BatchSheetActions
						batch={batch}
						canMove={canMove}
						actions={actions}
					/>
				}
			/>
			<BatchSheetStats
				batch={batch}
				overview={overview}
			/>
			<BatchCaravansList
				key={batch.id}
				batchId={batch.id}
				categories={overview?.category_composition ?? []}
				highlightId={caravanDialogs.viewing?.id ?? null}
				onOpen={caravanDialogs.openView}
			/>
		</Box>
	);
}

export default BatchSheet;
