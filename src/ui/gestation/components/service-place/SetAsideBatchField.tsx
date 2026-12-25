import { useMemo, useState } from 'react';
import { Button, FormHelperText, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import OwnBatchPickerDialog from '@/ui/batches/components/external/OwnBatchPickerDialog';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { isTerminalBatchType } from '@/core/batch-types/domain/terminalBatchTypes';

interface SetAsideBatchFieldProps {
	value: number | null;
	label: string | null;
	/** Batches that stay with the bulls: never a destination. */
	excludeIds: number[];
	subtitle: string;
	error?: string;
	onPick: (batchId: number, name: string) => void;
}

/**
 * The batch the unfit females go to, chosen in the batch picker (never typed). Never the death or
 * exit batch: a death or a sale is declared through its own flow, not by setting animals aside.
 */
export default function SetAsideBatchField({
	value,
	label,
	excludeIds,
	subtitle,
	error,
	onPick
}: SetAsideBatchFieldProps) {
	const [open, setOpen] = useState(false);
	const { data: batches = [] } = useBatches(undefined, undefined, 'own');
	const options = useMemo(
		() =>
			batches.filter(
				(b) =>
					b.is_active && b.id != null && !excludeIds.includes(b.id) && !isTerminalBatchType(b.batch_type_code)
			),
		[batches, excludeIds]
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
				onClose={() => setOpen(false)}
				onPick={(batch) => {
					onPick(batch.id!, batch.name);
					setOpen(false);
				}}
			/>
		</Stack>
	);
}
