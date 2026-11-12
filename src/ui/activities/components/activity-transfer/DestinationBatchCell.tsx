import { Box, Divider, ListItemIcon, ListSubheader, MenuItem, TableCell, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { AssignedBatch } from './activityTransfer';
import { destinationGroupLabel, type DestinationOptions } from './useTransferAssignments';

const CLEAR = '__clear__';
const CREATE = '__create__';

interface DestinationBatchCellProps {
	/** The batches this animal may go to, by activity: those its target category fits. */
	options: DestinationOptions[];
	value: AssignedBatch | null;
	/** Not ticked or untagged: the animal does not move. */
	disabled: boolean;
	onChange: (batch: AssignedBatch | null) => void;
	/** Creates a batch of the type that fits this animal. */
	onCreate: () => void;
}

const headOf = (b: { count: number; pendingIdentificationCount?: number }) =>
	b.count + (b.pendingIdentificationCount ?? 0);

/**
 * "Lote destino" of one animal, opened straight away: the batches of every other activity whose type
 * fits its target category (and the general ones), grouped by activity. The batch decides the activity.
 */
export default function DestinationBatchCell({
	options,
	value,
	disabled,
	onChange,
	onCreate
}: DestinationBatchCellProps) {
	const { cellSx, inputSx } = useGridCellStyles();
	const withBatches = options.filter((o) => o.batches.length > 0);
	const listed = value ? options.some((o) => o.batches.some((b) => b.id === value.batchId)) : true;

	const pick = (raw: string) => {
		if (raw === CREATE) return onCreate();

		if (raw === CLEAR) return onChange(null);

		for (const option of options) {
			const batch = option.batches.find((b) => String(b.id) === raw);

			if (batch) {
				onChange({
					batchId: batch.id,
					batchName: batch.name,
					isNew: false,
					activityId: option.activity.id,
					activityName: option.activity.name,
					activityColor: option.activity.color
				});
				return undefined;
			}
		}

		return undefined;
	};

	return (
		<TableCell
			sx={cellSx}
			onClick={(e) => e.stopPropagation()}
		>
			<TextField
				select
				fullWidth
				size="small"
				disabled={disabled}
				value={value ? String(value.batchId) : ''}
				onChange={(e) => pick(e.target.value)}
				SelectProps={{
					displayEmpty: true,
					MenuProps: { PaperProps: { sx: { maxHeight: 420 } } },
					renderValue: () =>
						value ? (
							<Box
								component="span"
								sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}
							>
								<Box
									component="span"
									sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: value.activityColor }}
								/>
								{value.batchName}
							</Box>
						) : (
							'Elegir lote…'
						)
				}}
				sx={{
					...inputSx,
					'& .MuiSelect-select': {
						fontWeight: value ? 600 : 400,
						color: value ? 'text.primary' : disabled ? 'text.disabled' : 'warning.dark'
					}
				}}
			>
				{!listed && value && <MenuItem value={String(value.batchId)}>{value.batchName}</MenuItem>}
				{withBatches.flatMap((option) => [
					<ListSubheader
						key={`h-${option.activity.id}`}
						sx={{ lineHeight: '30px', fontSize: '0.68rem', fontWeight: 800, color: option.activity.color }}
					>
						{destinationGroupLabel(option.activity)}
					</ListSubheader>,
					...option.batches.map((batch) => (
						<MenuItem
							key={batch.id}
							value={String(batch.id)}
							sx={{ fontSize: '0.85rem', pl: 3 }}
						>
							{`${batch.name}${batch.batchTypeName ? ` · ${batch.batchTypeName}` : ''} · ${headOf(batch)} cab.`}
						</MenuItem>
					))
				])}
				{withBatches.length === 0 && (
					<MenuItem
						disabled
						sx={{ fontSize: '0.8rem' }}
					>
						No hay lotes para esta categoría en otra actividad
					</MenuItem>
				)}
				<Divider />
				<MenuItem
					value={CREATE}
					sx={{ fontSize: '0.85rem', fontWeight: 700, color: 'primary.main' }}
				>
					<ListItemIcon sx={{ color: 'primary.main', minWidth: 28 }}>
						<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>
					</ListItemIcon>
					Crear lote nuevo
				</MenuItem>
				{value && (
					<MenuItem
						value={CLEAR}
						sx={{ fontSize: '0.85rem', color: 'text.secondary' }}
					>
						Quitar lote
					</MenuItem>
				)}
			</TextField>
		</TableCell>
	);
}
