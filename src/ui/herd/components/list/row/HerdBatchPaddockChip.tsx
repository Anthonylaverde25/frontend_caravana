import { useState } from 'react';
import { Chip, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { Permission } from '@/core/access/permissions';
import { daysSince, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { useCan } from '@/features/access/useCan';
import MoveBatchToPaddockDialog from '@/ui/paddocks/components/move/MoveBatchToPaddockDialog';

interface HerdBatchPaddockChipProps {
	batch: Batch;
}

/** "Potrero Sur · 12 días" or "Sin potrero"; a tap opens "Cambiar de potrero". */
export function HerdBatchPaddockChip({ batch }: HerdBatchPaddockChipProps) {
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const [open, setOpen] = useState(false);
	const paddock = batch.current_paddock;
	const label = paddock ? `${paddock.name} · ${sinceLabel(daysSince(paddock.since))}` : 'Sin potrero';

	return (
		<>
			<Tooltip title={canMove ? 'Cambiar de potrero' : ''}>
				<Chip
					size="small"
					variant="outlined"
					icon={<FuseSvgIcon size={14}>heroicons-outline:map-pin</FuseSvgIcon>}
					label={label}
					onClick={canMove ? () => setOpen(true) : undefined}
					sx={{ height: 26, fontSize: '0.72rem', fontWeight: 600, color: paddock ? 'text.primary' : 'text.secondary', maxWidth: { xs: 130, sm: 220 } }}
				/>
			</Tooltip>
			{canMove && (
				<MoveBatchToPaddockDialog open={open} onClose={() => setOpen(false)} batch={{ id: batch.id, name: batch.name, currentPaddock: paddock }} />
			)}
		</>
	);
}

export default HerdBatchPaddockChip;
