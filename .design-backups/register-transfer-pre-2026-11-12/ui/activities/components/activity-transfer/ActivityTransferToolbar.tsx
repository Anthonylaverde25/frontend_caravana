import { Button, Chip, InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { TransferSexFilter } from './activityTransfer';

interface ActivityTransferToolbarProps {
	search: string;
	onSearchChange: (value: string) => void;
	sex: TransferSexFilter;
	onSexChange: (value: TransferSexFilter) => void;
	sexCounts: Record<TransferSexFilter, number>;
	selectedCount: number;
	totalCount: number;
	onMarkVisible: () => void;
	onClear: () => void;
}

const SEX_OPTIONS: { value: TransferSexFilter; label: string }[] = [
	{ value: 'ALL', label: 'Todos' },
	{ value: 'H', label: 'Hembras' },
	{ value: 'M', label: 'Machos' }
];

/** Above the grid: search, the sex filter with its counts and the selection bar. */
export default function ActivityTransferToolbar({
	search,
	onSearchChange,
	sex,
	onSexChange,
	sexCounts,
	selectedCount,
	totalCount,
	onMarkVisible,
	onClear
}: ActivityTransferToolbarProps) {
	return (
		<Stack
			direction={{ xs: 'column', md: 'row' }}
			spacing={1.5}
			alignItems={{ xs: 'stretch', md: 'center' }}
		>
			<TextField
				size="small"
				variant="filled"
				placeholder="Buscar caravana..."
				value={search}
				onChange={(e) => onSearchChange(e.target.value)}
				InputProps={{
					disableUnderline: true,
					sx: { borderRadius: '6px', bgcolor: 'action.hover' },
					startAdornment: (
						<InputAdornment position="start">
							<FuseSvgIcon size={16}>heroicons-outline:magnifying-glass</FuseSvgIcon>
						</InputAdornment>
					)
				}}
				inputProps={{ style: { paddingTop: 8, paddingBottom: 8 } }}
				sx={{ width: { xs: '100%', md: 280 } }}
			/>
			<ToggleButtonGroup
				exclusive
				size="small"
				value={sex}
				onChange={(_, next: TransferSexFilter | null) => next && onSexChange(next)}
			>
				{SEX_OPTIONS.map((option) => (
					<ToggleButton
						key={option.value}
						value={option.value}
						sx={{ textTransform: 'none', fontWeight: 600, px: 1.5 }}
					>
						{`${option.label} (${sexCounts[option.value]})`}
					</ToggleButton>
				))}
			</ToggleButtonGroup>

			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
				sx={{ ml: { md: 'auto' } }}
			>
				<Chip
					size="small"
					color={selectedCount > 0 ? 'primary' : 'default'}
					label={`${selectedCount} de ${totalCount} seleccionados`}
					sx={{ fontWeight: 700 }}
				/>
				<Button
					size="small"
					onClick={onMarkVisible}
					sx={{ textTransform: 'none', fontWeight: 700 }}
				>
					Marcar visibles
				</Button>
				<Button
					size="small"
					onClick={onClear}
					disabled={selectedCount === 0}
					sx={{ textTransform: 'none', fontWeight: 700 }}
				>
					Desmarcar todo
				</Button>
			</Stack>
		</Stack>
	);
}
