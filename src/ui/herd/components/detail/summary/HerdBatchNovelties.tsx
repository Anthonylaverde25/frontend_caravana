import { Box, Button, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BatchAlert, BatchAlertSeverity } from '@/core/batches/domain/entities/BatchOverview';
import { useBatchAlertAction } from '../../../hooks/useBatchAlertAction';

const SEVERITY: Record<BatchAlertSeverity, { icon: string; color: string }> = {
	error: { icon: 'heroicons-outline:exclamation-circle', color: 'error.main' },
	warning: { icon: 'heroicons-outline:exclamation-triangle', color: 'warning.dark' },
	info: { icon: 'heroicons-outline:information-circle', color: 'text.secondary' }
};

const linkSx = { p: 0, minWidth: 0, fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap' } as const;

interface HerdBatchNoveltiesProps {
	alerts: BatchAlert[];
	onShowAll: () => void;
}

/**
 * What most needs attention in the batch (the server sorts them), in one line under the figures.
 * The rest wait in their tab. With nothing pending the line is not there at all.
 */
export function HerdBatchNovelties({ alerts, onShowAll }: HerdBatchNoveltiesProps) {
	const { actionOf, dialog } = useBatchAlertAction();
	const alert = alerts[0];

	if (!alert) return null;

	const action = actionOf(alert);
	const severity = SEVERITY[alert.severity];
	const others = alerts.length - 1;

	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'center',
				columnGap: 1.25,
				rowGap: 0.5,
				px: { xs: 2.5, md: 3.5 },
				py: 1.25
			}}
		>
			<FuseSvgIcon
				size={18}
				sx={{ color: severity.color, flexShrink: 0 }}
			>
				{severity.icon}
			</FuseSvgIcon>
			<Typography sx={{ flex: '1 1 200px', minWidth: 0, fontSize: '0.8125rem' }}>{alert.message}</Typography>
			{others > 0 && (
				<Button
					variant="text"
					size="small"
					onClick={onShowAll}
					sx={linkSx}
				>
					{`Ver ${others} ${others === 1 ? 'novedad más' : 'novedades más'}`}
				</Button>
			)}
			{action && (
				<Button
					variant="text"
					size="small"
					onClick={action.onClick}
					sx={linkSx}
				>
					{action.label}
				</Button>
			)}
			{dialog}
		</Box>
	);
}

export default HerdBatchNovelties;
