import { Button, Chip, InputAdornment, Paper, Stack, TextField, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ExternalFilterSelect from './ExternalFilterSelect';
import type { ExternalAnimals } from './useExternalAnimals';

const actionSx = {
	whiteSpace: 'nowrap',
	px: 2,
	height: 30,
	textTransform: 'none',
	fontSize: 'support',
	borderRadius: '6px'
} as const;

/** Search, supplier and batch, how it is listed, and marking everything that is listed. */
export function ExternalFilterBar({ animals }: { animals: ExternalAnimals }) {
	const { viewMode, allSelected, rows } = animals;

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
				<TextField
					size="small"
					hiddenLabel
					placeholder="Buscar por caravana, raza, categoría o lote..."
					value={animals.search}
					onChange={(e) => animals.setSearch(e.target.value)}
					sx={{
						flexGrow: 1,
						maxWidth: { md: 380 },
						'& .MuiOutlinedInput-root': { borderRadius: '6px', fontSize: 'data' }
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
					<ExternalFilterSelect
						value={animals.supplierId}
						onChange={animals.setSupplierId}
						options={animals.suppliers.map((supplier) => ({
							id: supplier.id,
							label: `${supplier.name} (${supplier.commercial_name || supplier.cuit})`
						}))}
						all="Todos los Proveedores"
						icon="heroicons-outline:building-storefront"
						minWidth={260}
					/>
					<ExternalFilterSelect
						value={animals.batchId}
						onChange={animals.setBatchId}
						options={animals.externalBatches.map((batch) => ({
							id: batch.id,
							label: `${batch.name} (${batch.provider_name || 'Externo'})`
						}))}
						all="Todos los Lotes"
						icon="heroicons-outline:rectangle-stack"
						minWidth={220}
					/>

					<Chip
						size="small"
						variant="outlined"
						label={`${rows.length} elegibles`}
						sx={{
							height: 30,
							px: 0.5,
							fontWeight: 600,
							whiteSpace: 'nowrap',
							fontSize: 'min',
							'& .MuiChip-label': { px: 1 }
						}}
					/>

					<Tooltip
						title={
							viewMode === 'hierarchy'
								? 'Cambiar a vista de tabla plana'
								: 'Cambiar a organización jerárquica (Proveedor → Lotes)'
						}
					>
						<Button
							variant="outlined"
							size="small"
							onClick={animals.switchView}
							startIcon={
								<FuseSvgIcon size={16}>
									{viewMode === 'flat'
										? 'heroicons-outline:building-library'
										: 'heroicons-outline:table-cells'}
								</FuseSvgIcon>
							}
							sx={actionSx}
						>
							{viewMode === 'flat' ? 'Proveedor → Lotes' : 'Tabla plana'}
						</Button>
					</Tooltip>

					<Button
						variant={allSelected ? 'contained' : 'outlined'}
						size="small"
						startIcon={
							<FuseSvgIcon size={16}>
								{allSelected ? 'heroicons-outline:x-mark' : 'heroicons-outline:check-circle'}
							</FuseSvgIcon>
						}
						onClick={animals.toggleAll}
						disabled={rows.length === 0}
						sx={actionSx}
					>
						{allSelected ? 'Deseleccionar' : 'Seleccionar Todo'}
					</Button>
				</Stack>
			</Stack>
		</Paper>
	);
}

export default ExternalFilterBar;
