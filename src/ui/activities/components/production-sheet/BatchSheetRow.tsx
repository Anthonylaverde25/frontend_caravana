import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import BatchHeadBadge from './BatchHeadBadge';
import { BatchFiguresLine, BatchIdentityLine } from './BatchRowDetails';
import { headOf } from './batchFigures';
import { BATCH_SHEET_COLUMNS } from './sheetColumns';
import { stageAccent } from './stageUi';

interface BatchSheetRowProps {
	batch: ActivityBatch;
	stageColor: string;
	/**
	 * Whether the management system of this batch was actually declared. When it was
	 * not, it is omitted rather than showing the column default as if it were an answer.
	 * See `declaresManagementSystem`.
	 */
	showManagementSystem: boolean;
	/** Whether the company has more than one farm, so the farm of each batch tells something. */
	showFarm: boolean;
	onOpenMenu: (event: React.MouseEvent<HTMLElement>, batch: ActivityBatch) => void;
	/** Opens the transfer of this batch's animals to another activity. */
	onTransferActivity: (batch: ActivityBatch) => void;
	/** The grip that drags the row to another stage; an empty cell keeps the grid aligned. */
	dragHandle?: React.ReactNode;
}

/**
 * One batch of the production sheet: grip, head-count badge, then name, what the batch is
 * (type · management) and its weights. An empty batch stays visible and states whether it was
 * emptied by a transfer or never held animals at all.
 */
export default function BatchSheetRow({
	batch,
	stageColor,
	showManagementSystem,
	showFarm,
	onOpenMenu,
	onTransferActivity,
	dragHandle
}: BatchSheetRowProps) {
	const accent = stageAccent(stageColor);
	const isEmpty = !batch.count && !(batch.pendingIdentificationCount ?? 0);

	return (
		<Box
			sx={{
				display: 'grid',
				gridTemplateColumns: BATCH_SHEET_COLUMNS,
				columnGap: 1.25,
				alignItems: 'center',
				py: 1.5,
				pl: 0.75,
				pr: 1,
				borderBottom: 1,
				borderColor: 'divider',
				opacity: isEmpty ? 0.7 : 1,
				transition: 'background-color 0.1s',
				'&:hover': { bgcolor: 'action.hover' },
				'&:hover .batch-row-action': { color: 'text.primary' }
			}}
		>
			{dragHandle ?? <Box />}

			<BatchHeadBadge
				head={headOf(batch)}
				stageColor={stageColor}
			/>

			<Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
				<Typography
					noWrap
					title={batch.name}
					sx={{ fontSize: '0.9rem', fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}
				>
					{batch.name}
				</Typography>
				<BatchIdentityLine
					batch={batch}
					showManagementSystem={showManagementSystem}
					showFarm={showFarm}
				/>
				<BatchFiguresLine batch={batch} />
			</Box>

			<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.25 }}>
				<Tooltip title="Transferir entre actividades">
					<IconButton
						className="batch-row-action"
						size="small"
						aria-label={`Transferir animales de ${batch.name} entre actividades`}
						onClick={(e) => {
							e.stopPropagation();
							onTransferActivity(batch);
						}}
						sx={{
							p: 0.75,
							color: 'text.disabled',
							'&:hover': { color: accent.solid, bgcolor: accent.tint }
						}}
					>
						<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>
					</IconButton>
				</Tooltip>
				<IconButton
					className="batch-row-action"
					size="small"
					aria-label={`Más acciones de ${batch.name}`}
					onClick={(e) => onOpenMenu(e, batch)}
					sx={{ p: 0.75, color: 'text.disabled', '&:hover': { bgcolor: 'action.selected' } }}
				>
					<FuseSvgIcon size={16}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
				</IconButton>
			</Box>
		</Box>
	);
}
