import { formatKg, hasMixedWeights } from '@/ui/herd/utils/herdFormat';
import { useMemo, useState } from 'react';
import {
	Box,
	Typography,
	CircularProgress,
	IconButton,
	Paper,
	Stack,
	Chip,
	Tooltip,
	useTheme,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	alpha
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import DataTable from '@/components/data-table/DataTable';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { getPartnerColumns } from '../../partners/components/PartnerColumns';
import AddCaravansDialog from './AddCaravansDialog';
import { useNavigate } from 'react-router';
import { BatchDetailsDialog } from './BatchDetailsDialog';
import EntryOrderStatusChip from '@/ui/entry-orders/components/EntryOrderStatusChip';
import LoadDteDialog from '@/ui/entry-orders/components/dte/LoadDteDialog';
import StartBatchServiceDialog from './dialogs/StartBatchServiceDialog';
import { OwnBatchesContainer } from './own/OwnBatchesContainer';
import BatchHeadCount from './BatchHeadCount';
import { ANY_SUPPLIER } from '@/core/partners/domain/entities/PartnerRole';

interface BatchesTableProps {
	/** Own batches alone are `OwnBatchesContainer`: the caller renders it directly. */
	filter?: 'external' | 'all';
	onCreateBatch?: () => void;
}

/**
 * BatchesTable Component
 * Displays the list of own batches and providers with their associated batches in a detail panel.
 */
export function BatchesTable({ filter = 'all', onCreateBatch }: BatchesTableProps) {
	const navigate = useNavigate();
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const { data: suppliers = [], isLoading: isLoadingSuppliers, isError: isErrorSuppliers } = usePartners(ANY_SUPPLIER);
	const { data: batches = [], isLoading: isLoadingBatches } = useBatches();

	// Spreadsheet/industrial palette (mismo patrón que ExternalBatchAssignmentView)
	const headerBg = theme.palette.background.default;
	const zebraBg = alpha(theme.palette.text.primary, 0.02);
	const headerBorder = theme.palette.divider;
	const bodyBorder = theme.palette.divider;
	const active = theme.palette.primary.main;

	const headerCellStyle = {
		py: 1.5,
		px: 1.5,
		fontSize: 'support',
		fontWeight: 600,
		color: 'text.secondary',
		borderBottom: '1px solid',
		borderRight: '1px solid',
		borderColor: headerBorder,
		whiteSpace: 'nowrap' as const,
		bgcolor: headerBg,
		'& .Mui-TableHeadCell-Content-Labels': {
			flex: 1,
			justifyContent: 'space-between'
		},
		'& .Mui-TableHeadCell-Content-Actions': {
			'& > button': {
				marginX: '2px'
			}
		}
	};

	const bodyCellStyle = {
		px: 1.5,
		py: 1.2,
		borderRight: '1px solid',
		borderBottom: '1px solid',
		borderColor: bodyBorder
	};

	const [addCaravansDialogOpen, setAddCaravansDialogOpen] = useState(false);
	const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
	const [selectedBatch, setSelectedBatch] = useState<any>(null);
	const [startServiceBatch, setStartServiceBatch] = useState<any>(null);
	const [dteOrderId, setDteOrderId] = useState<number | null>(null);

	const handleAddCaravans = (batch: any) => {
		setSelectedBatch(batch);
		setAddCaravansDialogOpen(true);
	};

	const handleViewDetails = (batch: any) => {
		setSelectedBatch(batch);
		setDetailsDialogOpen(true);
	};

	const columns = useMemo(() => getPartnerColumns(), []);

	const isLoading = isLoadingSuppliers || isLoadingBatches;

	if (isLoading) {
		return (
			<Box className="flex items-center justify-center p-32">
				<CircularProgress />
			</Box>
		);
	}

	if (isErrorSuppliers) {
		return (
			<Box className="text-error border-error rounded-8 bg-error-50 overflow-hidden border p-32 text-center">
				<Typography variant="h6">Error al cargar el panel de lotes</Typography>
				<Typography variant="body2">Por favor, intente nuevamente más tarde.</Typography>
			</Box>
		);
	}

	return (
		<Box className="w-full">
			{/* Section for Own Batches (without supplier) */}
			{filter !== 'external' && (
				<OwnBatchesContainer onCreateBatch={onCreateBatch} />
			)}

			{/* Main DataTable of Suppliers */}
			<DataTable
				columns={columns}
				data={suppliers}
					enableRowSelection={true}
					enableColumnOrdering={true}
					enableGlobalFilter={true}
					enableRowActions={true}
					enableExpanding={true}
					positionActionsColumn="last"
					renderDetailPanel={({ row }) => {
						// Filter batches belonging to this specific provider
						const providerBatches = batches.filter((b) => b.provider_id === row.original.id);

						return (
							<Box
								sx={{
									display: 'grid',
									width: '100%',
									p: 3,
									bgcolor: 'background.default',
									borderTop: 1,
									borderBottom: 1,
									borderColor: 'divider'
								}}
							>
								<Stack
									direction="row"
									alignItems="center"
									justifyContent="space-between"
									flexWrap="wrap"
									useFlexGap
									gap={1}
									sx={{
										mb: 2,
										px: 2,
										py: 1.25,
										borderRadius: '6px',
										border: '1px solid',
										borderColor: alpha(active, isDark ? 0.4 : 0.25),
										bgcolor: 'primary.soft'
									}}
								>
									<Stack
										direction="row"
										spacing={1.5}
										alignItems="center"
									>
										<Box
											sx={{
												display: 'flex',
												alignItems: 'center',
												justifyContent: 'center',
												width: 30,
												height: 30,
												borderRadius: '8px',
												bgcolor: active,
												color: 'primary.contrastText',
												flexShrink: 0,
												boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
											}}
										>
											<FuseSvgIcon size={18}>heroicons-outline:rectangle-stack</FuseSvgIcon>
										</Box>
										<Typography
											variant="subtitle2"
											sx={{
												fontWeight: 600,
												color: 'text.primary',
												fontSize: 'data',
												lineHeight: 1.3
											}}
										>
											Lotes asociados a este Proveedor
										</Typography>
									</Stack>
									<Chip
										size="small"
										variant="outlined"
										label={`${providerBatches.length} ${providerBatches.length === 1 ? 'lote' : 'lotes'}`}
										sx={{
											fontWeight: 600,
											color: active,
											borderColor: alpha(active, 0.4),
											bgcolor: 'background.paper',
											fontSize: 'min',
											height: 24
										}}
									/>
								</Stack>

								{providerBatches.length > 0 ? (
									<TableContainer>
										<Table
											size="small"
											sx={{
												borderCollapse: 'collapse',
												border: '1px solid',
												borderColor: headerBorder,
												bgcolor: 'background.paper'
											}}
										>
											<TableHead>
												<TableRow>
													<TableCell sx={headerCellStyle}>Lote</TableCell>
													<TableCell sx={headerCellStyle}>Establecimiento</TableCell>
													<TableCell sx={headerCellStyle}>Actividad</TableCell>
													<TableCell sx={headerCellStyle}>Peso Prom.</TableCell>
													<TableCell sx={headerCellStyle}>Tipo</TableCell>
													<TableCell sx={headerCellStyle}>Cabezas</TableCell>
													<TableCell sx={{ ...headerCellStyle, textAlign: 'center' }}>
														Estado
													</TableCell>
													<TableCell
														sx={{ ...headerCellStyle, borderRight: 0, textAlign: 'center' }}
													>
														Acciones
													</TableCell>
												</TableRow>
											</TableHead>
											<TableBody>
												{providerBatches.map((batch, index) => (
													<TableRow
														key={batch.id}
														hover
														sx={{
															cursor: 'default',
															bgcolor: index % 2 === 1 ? zebraBg : 'inherit',
															transition: 'background-color 0.15s ease'
														}}
													>
														<TableCell sx={bodyCellStyle}>
															<Typography
																sx={{
																	fontWeight: 600,
																	fontSize: 'support',
																	color: 'text.primary',
																	lineHeight: 1.2
																}}
															>
																{batch.name}
															</Typography>
															{batch.activity_name && (
																<Typography
																	variant="caption"
																	sx={{
																		color: active,
																		fontWeight: 600,
																		fontSize: 'min',
																		display: 'block'
																	}}
																>
																	{batch.activity_name}
																</Typography>
															)}
														</TableCell>
														<TableCell sx={{ ...bodyCellStyle, fontSize: 'data' }}>
															{batch.farm_name || 'Propio (RENSPA Compañía)'}
														</TableCell>
														<TableCell sx={{ ...bodyCellStyle, fontSize: 'data' }}>
															{batch.activity_name || '-'}
														</TableCell>
														<TableCell
															sx={{
																...bodyCellStyle,
																fontSize: 'data',
																fontWeight: 600,
																color: 'success.main'
															}}
														>
															{hasMixedWeights(batch)
																? `${formatKg(batch.total_weight)} · ${batch.weighed_category_count} categorías`
																: batch.current_weight
																	? `${batch.current_weight} kg/cab`
																	: 'Sin peso'}
														</TableCell>
														<TableCell sx={{ ...bodyCellStyle, fontSize: 'data' }}>
															{batch.batch_type_name || '-'}
														</TableCell>
														<TableCell sx={{ ...bodyCellStyle, fontSize: 'data' }}>
															{batch.entry_order ? (
																// Received over bought; head in transit have no caravan yet.
																<Tooltip
																	title={
																		batch.entry_order.in_transit_count > 0
																			? `${batch.entry_order.in_transit_count} cabezas en tránsito`
																			: 'Recibidas / compradas'
																	}
																>
																	<span>
																		{`${batch.entry_order.received_count} / ${batch.entry_order.head_count}`}
																		{batch.entry_order.in_transit_count > 0 &&
																			` (+${batch.entry_order.in_transit_count} cab. en tránsito)`}
																	</span>
																</Tooltip>
															) : (
																<BatchHeadCount batch={batch} />
															)}
														</TableCell>
														<TableCell sx={{ ...bodyCellStyle, textAlign: 'center' }}>
															{batch.entry_order ? (
																// A batch of a purchase is "waiting for its DTE", not "empty".
																<Tooltip title={`Orden ${batch.entry_order.code}`}>
																	<Box sx={{ display: 'inline-flex' }}>
																		<EntryOrderStatusChip status={batch.entry_order.status} progress={batch.entry_order} />
																	</Box>
																</Tooltip>
															) : (
																<Chip
																	size="small"
																	label={batch.is_active ? 'Activo' : 'Inactivo'}
																	color={batch.is_active ? 'success' : 'default'}
																	variant="outlined"
																	sx={{
																		fontWeight: 600,
																		fontSize: 'min',
																		height: 22
																	}}
																/>
															)}
														</TableCell>
														<TableCell
															sx={{
																...bodyCellStyle,
																borderRight: 0,
																textAlign: 'center'
															}}
														>
															<Stack
																direction="row"
																spacing={0.5}
																justifyContent="center"
															>
																<Tooltip title="Ver Detalles y Evolución">
																	<IconButton
																		size="small"
																		onClick={() => handleViewDetails(batch)}
																		sx={{ color: 'primary.main' }}
																	>
																		<FuseSvgIcon size={18}>
																			heroicons-outline:eye
																		</FuseSvgIcon>
																	</IconButton>
																</Tooltip>
																{batch.entry_order && (
																	<Tooltip title={`Ver orden de ingreso ${batch.entry_order.code}`}>
																		<IconButton
																			size="small"
																			onClick={() => navigate(`/entry-orders?orderId=${batch.entry_order?.id}`)}
																			sx={{ color: 'primary.main' }}
																		>
																			<FuseSvgIcon size={18}>heroicons-outline:truck</FuseSvgIcon>
																		</IconButton>
																	</Tooltip>
																)}
																{batch.entry_order && batch.entry_order.in_transit_count > 0 && (
																	<Tooltip title="Recibir hacienda">
																		<IconButton
																			size="small"
																			onClick={() => navigate(`/entry-orders?orderId=${batch.entry_order?.id}`)}
																			sx={{ color: 'warning.main' }}
																		>
																			<FuseSvgIcon size={18}>heroicons-outline:inbox-arrow-down</FuseSvgIcon>
																		</IconButton>
																	</Tooltip>
																)}
																{batch.entry_order &&
																	batch.entry_order.status === 'AWAITING_DTE' && (
																		<Tooltip title="Cargar DTE">
																			<IconButton
																				size="small"
																				onClick={() => setDteOrderId(batch.entry_order?.id ?? null)}
																				sx={{ color: 'secondary.main' }}
																			>
																				<FuseSvgIcon size={18}>
																					heroicons-outline:document-arrow-down
																				</FuseSvgIcon>
																			</IconButton>
																		</Tooltip>
																	)}
																{/* The caravans of a purchase enter only with its DTE. */}
																{!batch.entry_order && (
																<>
																<Tooltip title="Ingreso Múltiple (Manual)">
																	<IconButton
																		size="small"
																		onClick={() =>
																			navigate(`/batches/${batch.id}/bulk-entry`)
																		}
																		sx={{ color: 'secondary.main' }}
																	>
																		<FuseSvgIcon size={18}>
																			heroicons-outline:table-cells
																		</FuseSvgIcon>
																	</IconButton>
																</Tooltip>
																<Tooltip title="Añadir Caravana">
																	<IconButton
																		size="small"
																		onClick={() => handleAddCaravans(batch)}
																		sx={{ color: 'primary.main' }}
																	>
																		<FuseSvgIcon size={18}>
																			heroicons-outline:plus-circle
																		</FuseSvgIcon>
																	</IconButton>
																</Tooltip>
																</>
																)}
															</Stack>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									</TableContainer>
								) : (
									<Typography
										variant="body2"
										sx={{ color: 'text.secondary', fontStyle: 'italic' }}
									>
										Este proveedor no tiene lotes registrados.
									</Typography>
								)}
							</Box>
						);
					}}
					renderRowActions={({ row }) => (
						<Box sx={{ display: 'flex', gap: 1 }}>
							<IconButton
								size="small"
								title="Ver detalle"
								sx={{ color: 'primary.main' }}
								onClick={() => console.log('Ver proveedor', row.original.id)}
							>
								<FuseSvgIcon size={18}>heroicons-outline:eye</FuseSvgIcon>
							</IconButton>
							<IconButton
								size="small"
								title="Más opciones"
								sx={{ color: 'text.secondary' }}
								onClick={() => console.log('Acciones adicionales', row.original.id)}
							>
								<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
							</IconButton>
						</Box>
					)}
					initialState={{
						density: 'compact',
						showGlobalFilter: true,
						pagination: { pageSize: 15, pageIndex: 0 }
					}}
					muiTableProps={{
						sx: {
							border: '1px solid',
							borderColor: headerBorder
						}
					}}
					muiTableHeadCellProps={{ sx: headerCellStyle }}
					muiTableBodyCellProps={{ sx: bodyCellStyle }}
					muiTableBodyRowProps={{
						sx: {
							'&:nth-of-type(odd)': { bgcolor: zebraBg },
							'&:hover': { bgcolor: 'action.hover' }
						}
					}}
				/>
			<AddCaravansDialog
				open={addCaravansDialogOpen}
				onClose={() => setAddCaravansDialogOpen(false)}
				batch={selectedBatch}
			/>
			<BatchDetailsDialog
				open={detailsDialogOpen}
				onClose={() => setDetailsDialogOpen(false)}
				batch={selectedBatch}
				onStartService={(batch) => {
					setDetailsDialogOpen(false);
					setStartServiceBatch(batch);
				}}
			/>
			<LoadDteDialog
				orderId={dteOrderId}
				onClose={() => setDteOrderId(null)}
			/>
			<StartBatchServiceDialog
				open={Boolean(startServiceBatch)}
				onClose={() => setStartServiceBatch(null)}
				batch={startServiceBatch}
			/>
		</Box>
	);
}
