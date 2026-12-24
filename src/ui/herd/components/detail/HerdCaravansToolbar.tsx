import { InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { CaravanSummarySort, GestationStatus } from '@/core/caravans/domain/entities/CaravanSummary';

export type HerdSexFilter = 'ALL' | 'M' | 'H';
export type HerdGestationFilter = 'ALL' | GestationStatus;

interface HerdCaravansToolbarProps {
	search: string;
	sex: HerdSexFilter;
	gestation: HerdGestationFilter;
	sort: CaravanSummarySort;
	total: number | null;
	onSearchChange: (value: string) => void;
	onSexChange: (value: HerdSexFilter) => void;
	onGestationChange: (value: HerdGestationFilter) => void;
	onSortChange: (value: CaravanSummarySort) => void;
}

const fieldSx = { bgcolor: 'action.hover', minWidth: 160 } as const;

/** Filters of the batch caravans: tag search, sex, reproductive state and order. Every change goes to the server. */
export function HerdCaravansToolbar({
	search,
	sex,
	gestation,
	sort,
	total,
	onSearchChange,
	onSexChange,
	onGestationChange,
	onSortChange
}: HerdCaravansToolbarProps) {
	return (
		<Stack
			direction={{ xs: 'column', md: 'row' }}
			spacing={1.5}
			alignItems={{ xs: 'stretch', md: 'center' }}
			sx={{ px: { xs: 2.5, md: 3.5 }, py: 1.75 }}
		>
			<TextField
				variant="filled"
				size="small"
				placeholder="Caravana, raza o categoría"
				value={search}
				onChange={(event) => onSearchChange(event.target.value)}
				sx={{ ...fieldSx, minWidth: 260 }}
				InputProps={{
					startAdornment: (
						<InputAdornment position="start">
							<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
						</InputAdornment>
					)
				}}
			/>
			<TextField
				select
				variant="filled"
				size="small"
				label="Sexo"
				value={sex}
				onChange={(event) => onSexChange(event.target.value as HerdSexFilter)}
				sx={fieldSx}
			>
				<MenuItem value="ALL">Todos</MenuItem>
				<MenuItem value="H">Hembras</MenuItem>
				<MenuItem value="M">Machos</MenuItem>
			</TextField>
			<TextField
				select
				variant="filled"
				size="small"
				label="Reproducción"
				value={gestation}
				onChange={(event) => onGestationChange(event.target.value as HerdGestationFilter)}
				sx={fieldSx}
			>
				<MenuItem value="ALL">Todas</MenuItem>
				<MenuItem value="PREGNANT">Preñadas</MenuItem>
				<MenuItem value="EMPTY">Vacías</MenuItem>
				<MenuItem value="UNDIAGNOSED">Sin diagnóstico</MenuItem>
			</TextField>
			<TextField
				select
				variant="filled"
				size="small"
				label="Orden"
				value={sort}
				onChange={(event) => onSortChange(event.target.value as CaravanSummarySort)}
				sx={fieldSx}
			>
				<MenuItem value="recent">Último ingreso primero</MenuItem>
				<MenuItem value="identification">Por caravana</MenuItem>
			</TextField>
			{total !== null && (
				<Typography sx={{ ml: { md: 'auto !important' }, fontSize: 'support', color: 'text.secondary' }}>
					{`${total} ${total === 1 ? 'caravana' : 'caravanas'}`}
				</Typography>
			)}
		</Stack>
	);
}

export default HerdCaravansToolbar;
