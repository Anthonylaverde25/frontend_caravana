import { Box, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BatchDragData } from './batchDropRules';

/** The compact card that follows the pointer while a batch is dragged across the sheet. */
export default function BatchDragPreview({ batch, stage }: BatchDragData) {
	const head = batch.count + (batch.pendingIdentificationCount ?? 0);

	return (
		<Box
			sx={{
				width: 240,
				display: 'flex',
				alignItems: 'center',
				gap: 1.25,
				p: 1.25,
				bgcolor: 'white',
				borderRadius: '8px',
				border: `1px solid ${alpha(stage.color, 0.5)}`,
				borderLeft: `4px solid ${stage.color}`,
				boxShadow: '0 12px 28px rgba(0,0,0,0.18)',
				cursor: 'grabbing',
				transform: 'rotate(-1.5deg)'
			}}
		>
			<FuseSvgIcon
				size={18}
				sx={{ color: stage.color }}
			>
				material-outline:drag_indicator
			</FuseSvgIcon>
			<Box sx={{ minWidth: 0, flex: 1 }}>
				<Typography
					noWrap
					sx={{ fontWeight: 600, fontSize: 'support', color: 'text.primary', lineHeight: 1.2 }}
				>
					{batch.name}
				</Typography>
				<Typography
					noWrap
					sx={{ fontSize: 'min', color: 'text.secondary' }}
				>
					desde {stage.name}
				</Typography>
			</Box>
			<Typography sx={{ fontWeight: 600, fontSize: 'data', color: stage.color, whiteSpace: 'nowrap' }}>
				{head} cab.
			</Typography>
		</Box>
	);
}

