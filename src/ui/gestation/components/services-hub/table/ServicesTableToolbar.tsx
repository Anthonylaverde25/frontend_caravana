import { Chip, FormControlLabel, InputAdornment, Stack, Switch, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SegmentedFilter from '@/components/data-table/SegmentedFilter';
import { STAGE_LABELS, type QueueStage } from '../../../utils/servicesQueue';
import type { QueueFilters, ServicesQueueModel } from '../queue/useServicesQueue';

interface ServicesTableToolbarProps {
	model: ServicesQueueModel;
	batchOptions: { id: number; name: string }[];
	grouped: boolean;
	onGrouped: (grouped: boolean) => void;
}

/** One line over the table: search, the phases with their counts, and whether the rows go grouped by them. */
export default function ServicesTableToolbar({ model, batchOptions, grouped, onGrouped }: ServicesTableToolbarProps) {
	const { filters, tiles, allTile } = model;
	const batch = filters.batchId === 'ALL' ? null : batchOptions.find((option) => option.id === filters.batchId);
	const stages: { value: QueueFilters['stage']; label: string; count: number }[] = [
		{ value: 'ALL', label: 'Todas', count: allTile.count },
		...(Object.keys(tiles) as QueueStage[]).map((stage) => ({
			value: stage,
			label: STAGE_LABELS[stage],
			count: tiles[stage].count
		}))
	];

	return (
		<Stack
			direction="row"
			spacing={1.5}
			useFlexGap
			sx={{ flexWrap: 'wrap', alignItems: 'center' }}
		>
			<TextField
				size="small"
				placeholder="Buscar orden o lote"
				value={filters.search}
				onChange={(event) => model.setSearch(event.target.value)}
				sx={{ width: { xs: '100%', sm: 240 } }}
				slotProps={{
					htmlInput: { 'aria-label': 'Buscar orden o lote' },
					input: {
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
							</InputAdornment>
						)
					}
				}}
			/>
			<SegmentedFilter
				ariaLabel="Filtrar por estado"
				value={filters.stage}
				options={stages}
				onChange={model.setStage}
			/>
			{filters.batchId !== 'ALL' && (
				// It comes from a link, or from the selector of the other view.
				<Chip
					label={`Lote: ${batch?.name ?? `#${filters.batchId}`}`}
					onDelete={() => model.setBatchId('ALL')}
				/>
			)}
			<FormControlLabel
				control={
					<Switch
						size="small"
						checked={grouped}
						onChange={(event) => onGrouped(event.target.checked)}
					/>
				}
				label="Agrupar por estado"
				sx={{ ml: { xs: 0, md: 'auto' }, mr: 0, gap: 1, '& .MuiFormControlLabel-label': { fontSize: 'support' } }}
			/>
		</Stack>
	);
}
