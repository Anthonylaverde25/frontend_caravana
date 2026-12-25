import React from 'react';
import {
	Paper,
	Stack,
	TextField,
	InputAdornment,
	FormControl,
	Select,
	MenuItem,
	Chip,
	Button} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ListingLayoutToggle from '@/components/data-table/ListingLayoutToggle';
import PartnerGroupToggle, { PartnerGroupFilter } from './PartnerGroupToggle';

interface PartnerFilterBarProps {
	searchTerm: string;
	onSearchChange: (value: string) => void;
	selectedGroup: PartnerGroupFilter;
	onGroupChange: (value: PartnerGroupFilter) => void;
	groupCounts: Record<PartnerGroupFilter, number>;
	selectedStatus: 'ALL' | 'ACTIVE' | 'INACTIVE';
	onStatusChange: (value: 'ALL' | 'ACTIVE' | 'INACTIVE') => void;
	totalPartnersCount: number;
	totalFarmsCount: number;
	isAllSelected: boolean;
	onToggleSelectAll: () => void;
	hasPartners: boolean;
	onExport: () => void;
}

/**
 * PartnerFilterBar
 * Matches the canonical filter & search toolbar pattern of ExternalBatchAssignmentView.
 */
export function PartnerFilterBar({
	searchTerm,
	onSearchChange,
	selectedGroup,
	onGroupChange,
	groupCounts,
	selectedStatus,
	onStatusChange,
	totalPartnersCount,
	totalFarmsCount,
	isAllSelected,
	onToggleSelectAll,
	hasPartners,
	onExport
}: PartnerFilterBarProps) {

	return (
		<Paper
			elevation={0}
			sx={{
				p: 2,
				mb: 2,
				borderRadius: '8px',
				border: '1px solid',
				borderColor: 'divider',
				bgcolor: 'background.paper',
				boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
			}}
		>
			<Stack
				direction={{ xs: 'column', md: 'row' }}
				justifyContent="space-between"
				alignItems={{ xs: 'stretch', md: 'center' }}
				spacing={1.5}
			>
				{/* Search Input */}
				<TextField
					size="small"
					hiddenLabel
					placeholder="Buscar por razón social, CUIT, contacto, granja o RENSPA..."
					value={searchTerm}
					onChange={(e) => onSearchChange(e.target.value)}
					sx={{
						flexGrow: 1,
						maxWidth: { md: 400 },
						'& .MuiOutlinedInput-root': {
							borderRadius: '6px',
							fontSize: 'data'
						}
					}}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18} color="action">
									heroicons-outline:magnifying-glass
								</FuseSvgIcon>
							</InputAdornment>
						)
					}}
				/>

				{/* Filters & Actions */}
				<Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
					<PartnerGroupToggle value={selectedGroup} onChange={onGroupChange} counts={groupCounts} />

					{/* Status Filter */}
					<FormControl size="small" sx={{ minWidth: 160, width: 'auto' }}>
						<Select
							value={selectedStatus}
							onChange={(e) => onStatusChange(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
							sx={{
								borderRadius: '6px',
								fontSize: 'data',
								'& .MuiInputBase-input': { py: 1.15 }
							}}
						>
							<MenuItem value="ALL">Todos los Estados</MenuItem>
							<MenuItem value="ACTIVE">Solo Activos</MenuItem>
							<MenuItem value="INACTIVE">Solo Inactivos</MenuItem>
						</Select>
					</FormControl>

					{/* Result count chip */}
					<Chip
						size="small"
						variant="outlined"
						label={`${totalPartnersCount} en la lista • ${totalFarmsCount} granjas`}
						sx={{
							height: 30,
							px: 0.5,
							fontWeight: 600,
							whiteSpace: 'nowrap',
							fontSize: 'min',
							'& .MuiChip-label': { px: 1 }
						}}
					/>

					<ListingLayoutToggle listLabel="Tarjetas" />

					{/* Select All Button */}
					<Button
						variant={isAllSelected && hasPartners ? 'contained' : 'outlined'}
						size="small"
						startIcon={
							<FuseSvgIcon size={16}>
								{isAllSelected && hasPartners
									? 'heroicons-outline:x-mark'
									: 'heroicons-outline:check-circle'}
							</FuseSvgIcon>
						}
						onClick={onToggleSelectAll}
						disabled={!hasPartners}
						sx={{
							whiteSpace: 'nowrap',
							px: 2,
							height: 30,
							textTransform: 'none',
							fontSize: 'support',
							borderRadius: '6px'
						}}
					>
						{isAllSelected && hasPartners ? 'Deseleccionar' : 'Seleccionar Todo'}
					</Button>

					{/* Export Button */}
					<Button
						variant="outlined"
						size="small"
						color="inherit"
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-down-tray</FuseSvgIcon>}
						onClick={onExport}
						disabled={!hasPartners}
						sx={{
							whiteSpace: 'nowrap',
							px: 1.5,
							height: 30,
							textTransform: 'none',
							fontSize: 'support',
							borderRadius: '6px'
						}}
					>
						Exportar
					</Button>
				</Stack>
			</Stack>
		</Paper>
	);
}

export default PartnerFilterBar;
