import {
	Checkbox,
	Chip,
	IconButton,
	Stack,
	TableBody,
	TableCell,
	TableHead,
	TablePagination,
	TableRow,
	Tooltip,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { formatCuit } from '@/core/shared/domain/cuit';
import { Partner } from '@/core/partners/domain/entities/Partner';
import PartnerRoleChips from './PartnerRoleChips';

interface PartnerFlatTableProps {
	partners: Partner[];
	selectedPartnerIds: number[];
	page: number;
	rowsPerPage: number;
	onPageChange: (newPage: number) => void;
	onRowsPerPageChange: (newRowsPerPage: number) => void;
	onTogglePartner: (id: number) => void;
	onToggleAllPage: (pageIds: number[]) => void;
	onOpen: (partner: Partner) => void;
	onAddFarm: (partnerId: number) => void;
	onViewDetails: (partnerId: number) => void;
	onEditRoles: (partner: Partner) => void;
	onEdit: (partner: Partner) => void;
}

const COLUMNS = 10;

/**
 * PartnerFlatTable
 * Flat spreadsheet grid view for partners using the shared SheetGrid cell design.
 */
export function PartnerFlatTable({
	partners,
	selectedPartnerIds,
	page,
	rowsPerPage,
	onPageChange,
	onRowsPerPageChange,
	onTogglePartner,
	onToggleAllPage,
	onOpen,
	onAddFarm,
	onViewDetails,
	onEditRoles,
	onEdit
}: PartnerFlatTableProps) {
	const { headSx, indexSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();

	const paginatedRows = partners.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
	const pageIds = paginatedRows.map((partner) => partner.id);

	const isAllPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedPartnerIds.includes(id));
	const isSomePageSelected = pageIds.some((id) => selectedPartnerIds.includes(id)) && !isAllPageSelected;

	return (
		<Stack spacing={1}>
			<SheetGrid minWidth={1120} maxHeight={{ xs: 560, lg: 'calc(var(--page-height, 100vh) - 360px)' }}>
				<TableHead>
					<TableRow>
						<TableCell sx={indexSx}>
							<Checkbox
								size="small"
								checked={isAllPageSelected}
								indeterminate={isSomePageSelected}
								onChange={() => onToggleAllPage(pageIds)}
								sx={{ p: 0 }}
							/>
						</TableCell>
						<TableCell sx={indexSx}>#</TableCell>
						<TableCell sx={{ ...headSx, minWidth: 220 }}>Nombre / Razón social</TableCell>
						<TableCell sx={{ ...headSx, minWidth: 160 }}>Nombre comercial</TableCell>
						<TableCell sx={{ ...headSx, width: 145 }}>CUIT</TableCell>
						<TableCell sx={{ ...headSx, minWidth: 210 }}>Contacto</TableCell>
						<TableCell sx={{ ...headSx, width: 200 }}>Roles</TableCell>
						<TableCell sx={{ ...headSx, width: 130 }}>Establecimientos</TableCell>
						<TableCell sx={{ ...headSx, width: 95 }}>Estado</TableCell>
						<TableCell sx={{ ...headSx, width: 132, borderRight: 0 }} align="center">
							Acciones
						</TableCell>
					</TableRow>
				</TableHead>

				<TableBody>
					{paginatedRows.length === 0 && (
						<SheetGridEmptyRow colSpan={COLUMNS}>
							No se encontraron clientes ni proveedores con los filtros seleccionados.
						</SheetGridEmptyRow>
					)}

					{paginatedRows.map((partner, index) => {
						const isSelected = selectedPartnerIds.includes(partner.id);
						const farms = partner.farms || [];

						return (
							<TableRow
								key={partner.id}
								hover
								onClick={() => onOpen(partner)}
								sx={{
									cursor: 'pointer',
									bgcolor: isSelected ? selectedBg : index % 2 === 1 ? zebraBg : undefined
								}}
							>
								<TableCell
									sx={{ ...indexSx, cursor: 'pointer' }}
									onClick={(e) => {
										e.stopPropagation();
										onTogglePartner(partner.id);
									}}
								>
									<Checkbox checked={isSelected} size="small" sx={{ p: 0 }} />
								</TableCell>

								<TableCell sx={indexSx}>{page * rowsPerPage + index + 1}</TableCell>

								<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{partner.name}</TableCell>

								<TableCell
									sx={{
										...textCellSx,
										color: partner.commercial_name ? undefined : 'text.disabled'
									}}
								>
									{partner.commercial_name || 'No aplica'}
								</TableCell>

								<TableCell sx={textCellSx}>
									<Typography
										sx={{
											fontVariantNumeric: 'tabular-nums',
											fontWeight: 600,
											fontSize: 'support',
											color: 'primary.main',
											whiteSpace: 'nowrap'
										}}
									>
										{formatCuit(partner.cuit)}
									</Typography>
								</TableCell>

								<TableCell
									sx={{
										...textCellSx,
										color: partner.default_contact ? undefined : 'text.disabled'
									}}
								>
									{partner.getContactInfo()}
								</TableCell>

								<TableCell sx={{ ...textCellSx, py: 0.5 }}>
									<PartnerRoleChips roles={partner.roles} justifyContent="flex-start" />
								</TableCell>

								<TableCell sx={textCellSx}>
									<Chip
										label={`${farms.length} ${farms.length === 1 ? 'granja' : 'granjas'}`}
										size="small"
										variant="outlined"
										color={farms.length > 0 ? 'primary' : 'default'}
										sx={{ fontWeight: 600, fontSize: 'min', height: 20 }}
									/>
								</TableCell>

								<TableCell sx={textCellSx}>
									<Chip
										label={partner.is_active ? 'Activo' : 'Inactivo'}
										color={partner.is_active ? 'success' : 'default'}
										size="small"
										variant="outlined"
										sx={{ fontWeight: 600, fontSize: 'min', height: 20 }}
									/>
								</TableCell>

								<TableCell
									sx={{ ...textCellSx, borderRight: 0, px: 0.75 }}
									align="center"
									onClick={(e) => e.stopPropagation()}
								>
									<Stack direction="row" spacing={0.25} justifyContent="center">
										<Tooltip title="Añadir Granja">
											<IconButton size="small" onClick={() => onAddFarm(partner.id)}>
												<FuseSvgIcon size={16}>heroicons-outline:plus-circle</FuseSvgIcon>
											</IconButton>
										</Tooltip>
										<Tooltip title="Editar datos">
											<IconButton size="small" onClick={() => onEdit(partner)}>
												<FuseSvgIcon size={16}>heroicons-outline:pencil-square</FuseSvgIcon>
											</IconButton>
										</Tooltip>
										<Tooltip title="Editar qué vende">
											<IconButton size="small" onClick={() => onEditRoles(partner)}>
												<FuseSvgIcon size={16}>heroicons-outline:tag</FuseSvgIcon>
											</IconButton>
										</Tooltip>
										<Tooltip title="Ver ficha completa">
											<IconButton
												size="small"
												color="primary"
												onClick={() => onViewDetails(partner.id)}
											>
												<FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>
											</IconButton>
										</Tooltip>
									</Stack>
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</SheetGrid>

			<TablePagination
				component="div"
				count={partners.length}
				page={page}
				onPageChange={(_, newPage) => onPageChange(newPage)}
				rowsPerPage={rowsPerPage}
				onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
				rowsPerPageOptions={[15, 25, 50, 100]}
				labelRowsPerPage="Filas por página:"
				labelDisplayedRows={({ from, to, count }) =>
					`${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`
				}
			/>
		</Stack>
	);
}

export default PartnerFlatTable;
