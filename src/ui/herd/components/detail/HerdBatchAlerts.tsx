import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import type { BatchAlert } from '@/core/batches/domain/entities/BatchOverview';
import { useBatchAlertAction } from '../../hooks/useBatchAlertAction';

interface HerdBatchAlertsProps {
	alerts: BatchAlert[];
}

/**
 * What needs attention in the batch, most serious first (the server sorts them). Each alert opens
 * the document that explains it.
 */
export function HerdBatchAlerts({ alerts }: HerdBatchAlertsProps) {
	const { actionOf, dialog } = useBatchAlertAction();

	return (
		<Paper
			elevation={0}
			sx={{ p: 2, borderRadius: '8px', border: 1, borderColor: 'divider', height: '100%' }}
		>
			<Typography
				variant="subtitle2"
				sx={{ fontWeight: 600, mb: 1.5 }}
			>
				Novedades
			</Typography>
			{alerts.length === 0 ? (
				<Alert
					severity="success"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					Sin novedades pendientes en este lote.
				</Alert>
			) : (
				<Stack spacing={1}>
					{alerts.map((alert, index) => {
						const action = actionOf(alert);

						return (
							<Alert
								key={`${alert.type}-${alert.link?.id ?? index}`}
								severity={alert.severity}
								sx={{ fontSize: 'support', py: 0.25, alignItems: 'center' }}
								action={
									action ? (
										<Button
											size="small"
											color="inherit"
											onClick={action.onClick}
											sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap' }}
										>
											{action.label}
										</Button>
									) : undefined
								}
							>
								{alert.message}
							</Alert>
						);
					})}
				</Stack>
			)}
			{dialog}
		</Paper>
	);
}

export default HerdBatchAlerts;
