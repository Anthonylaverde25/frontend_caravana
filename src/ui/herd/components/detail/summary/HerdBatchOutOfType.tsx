import { Box, Button, Stack, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useAnimalsOutOfBatchType } from '@/features/batches/hooks/useAnimalsOutOfBatchType';

interface HerdBatchOutOfTypeProps {
	batchId: number;
	onMove?: (caravanIds: number[], targetBatchId?: number) => void;
}

/**
 * The animals of the batch that its type no longer receives (calves that became novillitos, a
 * novillito that became novillo): by category, with the batches that would receive them, and one
 * action that opens the transfer with them ticked. Nothing when the batch is in order.
 */
export function HerdBatchOutOfType({ batchId, onMove }: HerdBatchOutOfTypeProps) {
	const { data: rows = [] } = useAnimalsOutOfBatchType(batchId);

	if (rows.length === 0) return null;

	const byCategory = new Map<string, number>();
	rows.forEach((r) => byCategory.set(r.category, (byCategory.get(r.category) ?? 0) + 1));
	const what = [...byCategory.entries()].map(([category, count]) => `${count} ${category}`).join(', ');
	const receivers = [...new Set(rows.flatMap((r) => r.batches_that_receive_it.map((b) => b.name)))];
	// Preselected only when one batch receives every one of them: otherwise the operator chooses.
	const sharedReceivers = rows
		.map((r) => r.batches_that_receive_it.map((b) => b.id))
		.reduce((common, ids) => common.filter((id) => ids.includes(id)));
	const onlyReceiver = sharedReceivers.length === 1 ? sharedReceivers[0] : undefined;

	return (
		<Box sx={{ px: 3, pt: 2 }}>
			<Stack
				spacing={0.5}
				sx={{ borderLeft: 3, borderColor: 'warning.main', pl: 1.5 }}
			>
				<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'warning.dark' }}>
					{`${rows.length} ${rows.length === 1 ? 'animal' : 'animales'} fuera del tipo del lote`}
				</Typography>
				<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
					{`${rows[0].batch_type_name} no recibe ${what}.`}
					{receivers.length > 0
						? ` ${rows.length === 1 ? 'Lo' : 'Los'} ${receivers.length === 1 ? 'recibe' : 'reciben'}: ${receivers.join(', ')}.`
						: ' No hay un lote activo que los reciba: crealo al transferir.'}
				</Typography>
				{onMove && (
					<Tooltip title="Abre el traslado con estos animales marcados">
						<Button
							variant="text"
							size="small"
							onClick={() => onMove(rows.map((r) => r.caravan_id), onlyReceiver)}
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>}
							sx={{ alignSelf: 'flex-start', p: 0, minWidth: 0, fontWeight: 600, textTransform: 'none' }}
						>
							{`Transferir (${rows.length})`}
						</Button>
					</Tooltip>
				)}
			</Stack>
		</Box>
	);
}

export default HerdBatchOutOfType;
