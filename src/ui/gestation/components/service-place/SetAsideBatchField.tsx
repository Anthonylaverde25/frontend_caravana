import { useMemo, useState } from 'react';
import { Button, FormHelperText, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import OwnBatchPickerDialog from '@/ui/batches/components/external/OwnBatchPickerDialog';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import { batchTypeAccepts, type CategoryPair } from '@/core/batch-types/domain/batchCategoryFit';
import { isTerminalBatchType } from '@/core/batch-types/domain/terminalBatchTypes';

interface SetAsideBatchFieldProps {
	value: number | null;
	label: string | null;
	/** Batches that stay with the bulls: never a destination. */
	excludeIds: number[];
	/** What they are: only the batches that take all of them are offered. Absent, every batch is. */
	categories?: CategoryPair[];
	subtitle: string;
	error?: string;
	onPick: (batchId: number, name: string) => void;
}

/**
 * The batch of the ones that do not go to the service, chosen in the picker (never typed) or created
 * from it, each with its paddock: that is what says whether they stay near the bulls. Never the death or
 * exit batch: a death or a sale is declared through its own flow, not by setting animals aside.
 */
export default function SetAsideBatchField({
	value,
	label,
	excludeIds,
	categories,
	subtitle,
	error,
	onPick
}: SetAsideBatchFieldProps) {
	const [open, setOpen] = useState(false);
	const [creating, setCreating] = useState(false);
	const { data: batchTypes = [] } = useBatchTypes();
	const { data: batches = [] } = useBatches(undefined, undefined, 'own');
	const options = useMemo(
		() =>
			batches.filter(
				(b) =>
					b.is_active &&
					b.id != null &&
					!excludeIds.includes(b.id) &&
					!isTerminalBatchType(b.batch_type_code) &&
					batchTypeAccepts(batchTypes, b.batch_type_id, categories ?? [])
			),
		[batches, batchTypes, categories, excludeIds]
	);

	return (
		<Stack spacing={0.5}>
			<Button
				variant="outlined"
				size="small"
				onClick={() => setOpen(true)}
				color={error ? 'error' : 'primary'}
				startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-right-circle</FuseSvgIcon>}
				sx={{
					alignSelf: 'flex-start',
					textTransform: 'none',
					fontWeight: value ? 600 : 500,
					borderRadius: '6px'
				}}
			>
				{value ? `A ${label}` : 'Elegir lote…'}
			</Button>
			{error && <FormHelperText error>{error}</FormHelperText>}
			<OwnBatchPickerDialog
				open={open}
				batches={options}
				selectedId={value ?? ''}
				subtitle={subtitle}
				showPaddock
				onClose={() => setOpen(false)}
				onPick={(batch) => {
					onPick(batch.id!, batch.name);
					setOpen(false);
				}}
				onCreate={() => {
					setOpen(false);
					setCreating(true);
				}}
			/>
			<CreateBatchDialog
				open={creating}
				onClose={() => setCreating(false)}
				onSuccess={(batch: { id?: number; name?: string } | null) => {
					if (batch?.id) onPick(batch.id, batch.name ?? `Lote #${batch.id}`);
				}}
			/>
		</Stack>
	);
}
