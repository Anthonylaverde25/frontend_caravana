import React from 'react';
import {
	Paper,
	Stack,
	Box,
	Typography,
	Chip,
	Button,
	IconButton,
	Tooltip,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	Checkbox,
	useTheme,
	alpha,
	TablePagination,
	Collapse
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { BatchGroup, CaravanItem } from '../types/caravanViewTypes';

interface CaravanBatchGroupCardProps {
	group: BatchGroup;
	selectedCaravanIds: number[];
	defaultExpanded?: boolean;
	onToggleCaravan: (id: number) => void;
	onToggleGroup: (ids: number[]) => void;
	onAddCaravan: (batchId: number) => void;
	onBulkWeightEntry?: (batchId: number) => void;
	onWeightSheet?: (batchId: number) => void;
	onOpenBatchDetail: (batch: any) => void;
	onViewCaravan: (caravan: CaravanItem) => void;
	onEditCaravan: (caravan: CaravanItem) => void;
	onWeightCaravan: (caravan: CaravanItem) => void;
	onTransferCaravan: (caravan: CaravanItem) => void;
}

/**
 * CaravanBatchGroupCard
 * Canonical panel card representing a Lot and its Caravans in the hierarchy view mode.
 * Replaces the nested accordion with an open, elegant, full-width section card.
 */
export function CaravanBatchGroupCard({
	group,
	selectedCaravanIds,
	defaultExpanded = false,
	onToggleCaravan,
	onToggleGroup,
	onAddCaravan,
	onBulkWeightEntry,
	onWeightSheet,
	onOpenBatchDetail,
	onViewCaravan,
	onEditCaravan,
	onWeightCaravan,
	onTransferCaravan
}: CaravanBatchGroupCardProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const headerBg = theme.palette.background.default;
	const zebraBg = alpha(theme.palette.text.primary, 0.02);
	const headerBorder = theme.palette.divider;
	const bodyBorder = theme.palette.divider;
	const active = theme.palette.primary.main;

	const headerCellStyle = {
		py: 1.2,
		px: 1.5,
		fontSize: 'support',
		fontWeight: 600,
		color: 'text.secondary',
		borderBottom: '1px solid',
		borderRight: '1px solid',
		borderColor: headerBorder,
		whiteSpace: 'nowrap' as const,
		bgcolor: headerBg
	};

	const bodyCellStyle = {
		px: 1.5,
		py: 1.1,
		borderRight: '1px solid',
		borderBottom: '1px solid',
		borderColor: bodyBorder
	};

	const batchIds = group.caravans.map((c) => c.id);
	const selectedCountInBatch = batchIds.filter((id) => selectedCaravanIds.includes(id)).length;
	const isAllBatchSelected = batchIds.length > 0 && selectedCountInBatch === batchIds.length;
	const isSomeBatchSelected = selectedCountInBatch > 0 && !isAllBatchSelected;

	const [page, setPage] = React.useState(0);
	const rowsPerPage = 15;
	const paginatedCaravans = group.caravans.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

	const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);

	React.useEffect(() => {
		setIsExpanded(defaultExpanded);
	}, [defaultExpanded]);

	return (
		<Paper
			elevation={0}
			sx={{
				border: 1,
				borderColor: 'divider',
				borderRadius: '8px',
				overflow: 'hidden',
				bgcolor: 'background.paper',
				mb: 3
			}}
		>
			{/* Lot Header */}
			<Stack
				direction={{ xs: 'column', md: 'row' }}
				alignItems={{ xs: 'flex-start', md: 'center' }}
				justifyContent="space-between"
				spacing={1.5}
				sx={{
					px: 2.5,
					py: 1.5,
					borderBottom: isExpanded ? '2px solid' : '1px solid',
					borderColor: isExpanded
						? isDark ? alpha(active, 0.55) : alpha(active, 0.35)
						: 'divider',
					bgcolor: 'primary.soft',
					transition: 'border-bottom 0.2s ease'
				}}
			>
				<Stack
					direction="row"
					spacing={1.5}
					alignItems="center"
					onClick={() => setIsExpanded((prev) => !prev)}
					sx={{ cursor: 'pointer', userSelect: 'none' }}
				>
					<Box
						sx={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							width: 34,
							height: 34,
							borderRadius: '8px',
							bgcolor: active,
							color: 'primary.contrastText',
							flexShrink: 0,
							boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
						}}
					>
						<FuseSvgIcon size={18}>heroicons-outline:rectangle-stack</FuseSvgIcon>
					</Box>
					<Box>
						<Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}>
							{group.batchName}
						</Typography>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
							{group.farmName ? `Establecimiento: ${group.farmName} • ` : ''}
							{group.totalHeads} {group.totalHeads === 1 ? 'cabeza' : 'cabezas'}
							{group.averageWeight > 0 ? ` • Peso Promedio: ${Math.round(group.averageWeight)} kg` : ''}
						</Typography>
					</Box>
				</Stack>

				<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
					{selectedCountInBatch > 0 && (
						<Chip
							size="small"
							color="primary"
							label={`${selectedCountInBatch} seleccionadas`}
							sx={{ fontSize: 'min', height: 24, fontWeight: 600 }}
						/>
					)}

					<Button
						size="small"
						variant="outlined"
						startIcon={<FuseSvgIcon size={15}>heroicons-outline:plus</FuseSvgIcon>}
						onClick={() => onAddCaravan(group.batchId)}
						sx={{ height: 28, textTransform: 'none', fontWeight: 600, fontSize: 'min', borderRadius: '6px' }}
					>
						Añadir Caravana
					</Button>

					<Tooltip title="Carga Masiva de Pesajes">
						<IconButton
							size="small"
							color="success"
							onClick={() => onBulkWeightEntry?.(group.batchId)}
							sx={{ height: 28, width: 28 }}
						>
							<FuseSvgIcon size={16}>heroicons-outline:scale</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					<Tooltip title="Planilla de Control">
						<IconButton
							size="small"
							color="inherit"
							onClick={() => onWeightSheet?.(group.batchId)}
							sx={{ height: 28, width: 28 }}
						>
							<FuseSvgIcon size={16}>heroicons-outline:document-text</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					<Tooltip title="Detalle del Lote">
						<IconButton
							size="small"
							color="inherit"
							onClick={() => onOpenBatchDetail(group.rawBatch)}
							sx={{ height: 28, width: 28 }}
						>
							<FuseSvgIcon size={16}>heroicons-outline:folder-open</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					<Tooltip title={isExpanded ? 'Colapsar Lote' : 'Expandir Lote'}>
						<IconButton
							size="small"
							onClick={() => setIsExpanded((prev) => !prev)}
							sx={{
								height: 28,
								width: 28,
								transition: 'transform 0.2s ease',
								transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
							}}
						>
							<FuseSvgIcon size={18}>heroicons-outline:chevron-down</FuseSvgIcon>
						</IconButton>
					</Tooltip>
				</Stack>
			</Stack>

			{/* Table of Caravans (Lazy unmounted when collapsed) */}
			<Collapse in={isExpanded} timeout="auto" unmountOnExit>
				<TableContainer>
				<Table stickyHeader size="small" sx={{ borderCollapse: 'collapse' }}>
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...headerCellStyle, width: 44, textAlign: 'center', p: 0.5 }}>
								<Checkbox
									size="small"
									checked={isAllBatchSelected}
									indeterminate={isSomeBatchSelected}
									onChange={() => onToggleGroup(batchIds)}
									sx={{ p: 0.5 }}
								/>
							</TableCell>
							<TableCell sx={{ ...headerCellStyle, width: 44, textAlign: 'center' }}>#</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 160 }}>Caravana</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 130 }}>Categoría</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 100 }}>Sexo</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 130 }}>Est. Fisiológico</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 120 }}>Raza</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 90 }}>Dentición</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 120, textAlign: 'right' }}>Peso Actual</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 120 }}>Fecha Ingreso</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 130, borderRight: 0, textAlign: 'center' }}>
								Acciones
							</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{group.caravans.length === 0 ? (
							<TableRow>
								<TableCell colSpan={11} sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
									No hay caravanas registradas en este lote.
								</TableCell>
							</TableRow>
						) : (
							paginatedCaravans.map((caravan, index) => {
								const isSelected = selectedCaravanIds.includes(caravan.id);
								const rowBg = isSelected
									? 'primary.soft'
									: index % 2 === 1
										? zebraBg
										: 'inherit';

								return (
									<TableRow
										key={caravan.id}
										hover
										sx={{ bgcolor: rowBg, transition: 'background-color 0.15s ease' }}
									>
										<TableCell
											sx={{ ...bodyCellStyle, textAlign: 'center', p: 0.5, cursor: 'pointer' }}
											onClick={() => onToggleCaravan(caravan.id)}
										>
											<Checkbox checked={isSelected} size="small" sx={{ p: 0.5 }} />
										</TableCell>
										<TableCell
											sx={{
												...bodyCellStyle,
												textAlign: 'center',
												color: 'text.secondary',
												fontSize: 'data',
												fontWeight: 600
											}}
										>
											{page * rowsPerPage + index + 1}
										</TableCell>
										<TableCell
											sx={{ ...bodyCellStyle, cursor: 'pointer' }}
											onClick={() => onViewCaravan(caravan)}
										>
											<Typography
												sx={{
													fontVariantNumeric: 'tabular-nums',
													fontWeight: 600,
													color: 'primary.main',
													fontSize: 'data',
													lineHeight: 1.1,
													'&:hover': {
														textDecoration: 'underline'
													}
												}}
											>
												#{caravan.identification}
											</Typography>
											{caravan.breed && (
												<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min', display: 'block' }}>
													{caravan.breed}
												</Typography>
											)}
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'support', color: 'text.secondary' }}>
												{caravan.category_name || caravan.category || '-'}
											</Typography>
											{caravan.subcategory_name && (
												<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min', display: 'block' }}>
													{caravan.subcategory_name}
												</Typography>
											)}
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Chip
												size="small"
												label={caravan.sex === 'M' ? 'Macho' : 'Hembra'}
												color={caravan.sex === 'M' ? 'info' : 'secondary'}
												variant="outlined"
												sx={{ fontWeight: 600, fontSize: 'min', height: 22 }}
											/>
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											{caravan.sex === 'H' ? (
												caravan.female_details ? (
													<Chip
														size="small"
														label={caravan.female_details.is_empty ? 'Vacía' : 'Preñada'}
														color={caravan.female_details.is_empty ? 'default' : 'secondary'}
														sx={{ fontWeight: 600, fontSize: 'min', height: 20 }}
													/>
												) : (
													<Typography variant="caption" sx={{ color: 'text.secondary' }}>Vacía</Typography>
												)
											) : (
												<Typography variant="caption" sx={{ color: 'text.disabled' }}>N/A</Typography>
											)}
										</TableCell>
										<TableCell sx={{ ...bodyCellStyle, fontSize: 'data' }}>{caravan.breed || '-'}</TableCell>
										<TableCell sx={{ ...bodyCellStyle, fontSize: 'data' }}>{caravan.teeth} D</TableCell>
										<TableCell sx={{ ...bodyCellStyle, textAlign: 'right' }}>
											<Typography variant="body2" sx={{ color: 'success.main', fontWeight: 600, fontSize: 'support' }}>
												{caravan.current_weight ? `${caravan.current_weight} kg` : '-'}
											</Typography>
											{caravan.entry_weight && (
												<Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 'min', display: 'block' }}>
													ini: {caravan.entry_weight} kg
												</Typography>
											)}
										</TableCell>
										<TableCell sx={{ ...bodyCellStyle, fontSize: 'data', color: 'text.secondary' }}>
											{caravan.entry_date || '-'}
										</TableCell>
										<TableCell sx={{ ...bodyCellStyle, borderRight: 0, textAlign: 'center' }}>
											<Stack direction="row" spacing={0.5} justifyContent="center">
												<Tooltip title="Ver Detalles">
													<IconButton size="small" onClick={() => onViewCaravan(caravan)}>
														<FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>
													</IconButton>
												</Tooltip>
												<Tooltip title="Editar">
													<IconButton size="small" onClick={() => onEditCaravan(caravan)}>
														<FuseSvgIcon size={16}>heroicons-outline:pencil-alt</FuseSvgIcon>
													</IconButton>
												</Tooltip>
												<Tooltip title="Pesar">
													<IconButton size="small" color="success" onClick={() => onWeightCaravan(caravan)}>
														<FuseSvgIcon size={16}>heroicons-outline:scale</FuseSvgIcon>
													</IconButton>
												</Tooltip>
												<Tooltip title="Transferir">
													<IconButton size="small" color="primary" onClick={() => onTransferCaravan(caravan)}>
														<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>
													</IconButton>
												</Tooltip>
											</Stack>
										</TableCell>
									</TableRow>
								);
							})
						)}
					</TableBody>
				</Table>
			</TableContainer>

			{group.caravans.length > rowsPerPage && (
				<TablePagination
					component="div"
					count={group.caravans.length}
					page={page}
					onPageChange={(_, newPage) => setPage(newPage)}
					rowsPerPage={rowsPerPage}
					rowsPerPageOptions={[]}
					labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
					sx={{ borderTop: 1, borderColor: 'divider' }}
				/>
			)}
			</Collapse>
		</Paper>
	);
}

export default React.memo(CaravanBatchGroupCard);
