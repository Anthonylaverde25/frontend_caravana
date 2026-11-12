import { Box, Divider, ListItemIcon, ListSubheader, MenuItem, Stack, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import type { AssignedBatch, TransferSexFilter } from './activityTransfer';
import { destinationGroupLabel, type DestinationOptions } from './useTransferAssignments';

const CREATE = '__create__';

interface ActivityTransferBulkBarProps {
	/** Ticked animals on screen (after the sex filter and the search): what the bar acts on. */
	count: number;
	sex: TransferSexFilter;
	filtered: boolean;
	/** Target categories every one of them may take. */
	categoryOptions: CategoryOption[];
	/** Batches that may receive every one of them, by activity. */
	batchOptions: DestinationOptions[];
	onCategory: (key: string) => void;
	onBatch: (batch: AssignedBatch) => void;
	onCreateBatch: () => void;
	/** The category is decided at the chute: the bar only decides the batch. */
	atChute: boolean;
}

const fieldSx = {
	minWidth: 220,
	'& .MuiFilledInput-root': { borderRadius: '6px', bgcolor: 'action.hover' }
} as const;

function scopeLabel(count: number, sex: TransferSexFilter, filtered: boolean): string {
	if (sex === 'H') return `las ${count} hembras marcadas`;

	if (sex === 'M') return `los ${count} machos marcados`;

	return filtered ? `los ${count} animales visibles marcados` : `los ${count} animales marcados`;
}

/**
 * One decision for many animals: the target category or the destination batch of every ticked animal
 * on screen. Filtering by sex first is how "males to one batch, females to another" takes six clicks.
 */
export default function ActivityTransferBulkBar({
	count,
	sex,
	filtered,
	categoryOptions,
	batchOptions,
	onCategory,
	onBatch,
	onCreateBatch,
	atChute
}: ActivityTransferBulkBarProps) {
	const withBatches = batchOptions.filter((o) => o.batches.length > 0);

	const pickBatch = (raw: string) => {
		if (raw === CREATE) return onCreateBatch();

		for (const option of batchOptions) {
			const batch = option.batches.find((b) => String(b.id) === raw);

			if (batch) {
				onBatch({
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
		<Stack
			direction={{ xs: 'column', md: 'row' }}
			spacing={1.5}
			alignItems={{ xs: 'stretch', md: 'center' }}
			sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}
		>
			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
				sx={{ flex: 1, minWidth: 0 }}
			>
				<FuseSvgIcon
					size={16}
					sx={{ color: 'primary.main' }}
				>
					heroicons-outline:bolt
				</FuseSvgIcon>
				<Typography
					variant="body2"
					sx={{ fontWeight: 600 }}
				>
					{count === 0
						? 'Marcá animales para decidir en masa'
						: `Aplicar a ${scopeLabel(count, sex, filtered)}:`}
				</Typography>
			</Stack>

			{!atChute && (
				<TextField
					select
					size="small"
					variant="filled"
					hiddenLabel
					disabled={count === 0 || categoryOptions.length === 0}
					value=""
					onChange={(e) => onCategory(e.target.value)}
					SelectProps={{ displayEmpty: true, renderValue: () => 'Categoría destino…' }}
					InputProps={{ disableUnderline: true }}
					sx={fieldSx}
				>
					{categoryOptions.map((option) => (
						<MenuItem
							key={option.key}
							value={option.key}
							sx={{ fontSize: '0.85rem', pl: option.subcategoryId ? 3 : 2 }}
						>
							{option.label}
						</MenuItem>
					))}
				</TextField>
			)}

			<TextField
				select
				size="small"
				variant="filled"
				hiddenLabel
				disabled={count === 0}
				value=""
				onChange={(e) => pickBatch(e.target.value)}
				SelectProps={{
					displayEmpty: true,
					renderValue: () => 'Lote destino…',
					MenuProps: { PaperProps: { sx: { maxHeight: 420 } } }
				}}
				InputProps={{ disableUnderline: true }}
				sx={fieldSx}
			>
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
							{`${batch.name}${batch.batchTypeName ? ` · ${batch.batchTypeName}` : ''}`}
						</MenuItem>
					))
				])}
				{withBatches.length === 0 && (
					<MenuItem
						disabled
						sx={{ fontSize: '0.8rem' }}
					>
						Ningún lote recibe a todos: filtrá por sexo o categoría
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
			</TextField>
			<Box sx={{ display: { xs: 'none', md: 'block' }, width: 4 }} />
		</Stack>
	);
}
