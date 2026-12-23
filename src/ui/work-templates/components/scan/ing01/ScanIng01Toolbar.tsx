import React from 'react';
import { Box, Button, InputAdornment, Stack, TextField, alpha, useTheme } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export type Ing01RowFilter = 'ALL' | 'VALID' | 'WARNINGS';

interface ScanIng01ToolbarProps {
	searchTerm: string;
	onSearchChange: (term: string) => void;
	filter: Ing01RowFilter;
	onFilterChange: (filter: Ing01RowFilter) => void;
	totalRows: number;
	onAddRow: () => void;
}

/** Search, quick filters and "Agregar Fila" above the ING-01 table. */
export const ScanIng01Toolbar: React.FC<ScanIng01ToolbarProps> = ({
	searchTerm,
	onSearchChange,
	filter,
	onFilterChange,
	totalRows,
	onAddRow
}) => {
	const isDark = useTheme().palette.mode === 'dark';
	const activeColor = isDark ? '#60a5fa' : '#0a6ed1';
	const filters: { id: Ing01RowFilter; label: string }[] = [
		{ id: 'ALL', label: `Todos (${totalRows})` },
		{ id: 'VALID', label: 'Validados' },
		{ id: 'WARNINGS', label: 'Con Advertencias' }
	];

	return (
		<Stack
			direction={{ xs: 'column', md: 'row' }}
			justifyContent="space-between"
			alignItems={{ xs: 'stretch', md: 'center' }}
			spacing={1.5}
			sx={{ mb: 2 }}
		>
			<TextField
				size="small"
				placeholder="Buscar por caravana, categoría, raza u observaciones..."
				value={searchTerm}
				onChange={(e) => onSearchChange(e.target.value)}
				sx={{
					flexGrow: 1,
					maxWidth: { md: 380 },
					'& .MuiOutlinedInput-root': { borderRadius: '6px', fontSize: '0.85rem' }
				}}
				InputProps={{
					startAdornment: (
						<InputAdornment position="start">
							<FuseSvgIcon
								size={18}
								color="action"
							>
								heroicons-outline:magnifying-glass
							</FuseSvgIcon>
						</InputAdornment>
					)
				}}
			/>

			<Stack
				direction="row"
				spacing={1.5}
				flexWrap="wrap"
				useFlexGap
				alignItems="center"
			>
				<Box
					sx={{
						display: 'inline-flex',
						overflowX: 'auto',
						maxWidth: '100%',
						scrollbarWidth: 'none',
						// What does not fit slides; a button never shrinks over the next one.
						'& > *': { flexShrink: 0, whiteSpace: 'nowrap' },
						alignItems: 'center',
						gap: 0.25,
						p: 0.25,
						borderRadius: '8px',
						border: '1px solid',
						borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
						bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc'
					}}
				>
					{filters.map((item) => {
						const isSelected = filter === item.id;
						return (
							<Button
								key={item.id}
								size="small"
								onClick={() => onFilterChange(item.id)}
								sx={{
									minWidth: 0,
									px: 1.25,
									height: 26,
									borderRadius: '6px',
									fontSize: '0.72rem',
									fontWeight: isSelected ? 600 : 500,
									textTransform: 'none',
									color: isSelected ? activeColor : isDark ? '#94a3b8' : '#64748b',
									bgcolor: isSelected ? alpha(activeColor, 0.12) : 'transparent',
									'&:hover': {
										bgcolor: isSelected
											? alpha(activeColor, 0.16)
											: isDark
												? 'rgba(255, 255, 255, 0.07)'
												: '#edf1f5'
									}
								}}
							>
								{item.label}
							</Button>
						);
					})}
				</Box>

				<Button
					variant="contained"
					size="small"
					startIcon={<AddIcon />}
					onClick={onAddRow}
					sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px' }}
				>
					Agregar Fila
				</Button>
			</Stack>
		</Stack>
	);
};
