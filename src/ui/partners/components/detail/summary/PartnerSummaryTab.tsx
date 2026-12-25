import { Box, Chip, Stack, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { FiscalDocument } from '@/core/fiscal/domain/entities/FiscalDocument';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import type { ExitOrderSummary } from '@/features/exit-orders/types';
import { EMPTY_PARTNER_VALUE, farmLocationLabel } from '../../../utils/partnerFormat';
import PartnerKpiRow from './PartnerKpiRow';
import PartnerProfile from './PartnerProfile';
import PartnerSection, { PartnerSectionAction } from './PartnerSection';
import PartnerRecentActivityPanels from './PartnerRecentActivityPanels';

interface PartnerSummaryTabProps {
	partner: Partner;
	fiscalDocuments: FiscalDocument[];
	fiscalCount: number;
	fiscalTotal: string | null;
	entryOrders: EntryOrderSummary[];
	exitOrders: ExitOrderSummary[];
	onEdit: () => void;
	onEditRoles: () => void;
	onAddFarm: () => void;
	onShowContacts: () => void;
	onShowFarms: () => void;
	onShowDocuments: () => void;
	onShowOrders: () => void;
}

/**
 * The "Resumen" tab (mirrors HerdBatchSummaryTab): aside profile on the left and, beside it,
 * hairline-separated KPIs, origin farms and recent documents/orders.
 */
export default function PartnerSummaryTab({
	partner,
	fiscalDocuments,
	fiscalCount,
	fiscalTotal,
	entryOrders,
	exitOrders,
	onEdit,
	onEditRoles,
	onAddFarm,
	onShowContacts,
	onShowFarms,
	onShowDocuments,
	onShowOrders
}: PartnerSummaryTabProps) {
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const farms = partner.farms ?? [];
	const entryHeadsCount = entryOrders.reduce((acc, o) => acc + (o.head_count ?? 0), 0);
	const exitHeadsCount = exitOrders.reduce((acc, o) => acc + (o.exited_count || o.planned_head_count), 0);

	const showDocsPanel = partner.isSupplier() || fiscalCount > 0;
	const showOrdersPanel =
		partner.hasRole('SUPPLIER_LIVESTOCK') ||
		partner.hasRole('CUSTOMER_LIVESTOCK') ||
		entryOrders.length > 0 ||
		exitOrders.length > 0;

	return (
		<Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', bgcolor: 'background.paper' }}>
			<PartnerProfile
				partner={partner}
				onEdit={onEdit}
				onEditRoles={onEditRoles}
				onShowContacts={onShowContacts}
			/>

			<Box sx={{ flex: '999 1 560px', minWidth: 0, '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
				<PartnerKpiRow
					partner={partner}
					fiscalCount={fiscalCount}
					fiscalTotal={fiscalTotal}
					entryOrdersCount={entryOrders.length}
					entryHeadsCount={entryHeadsCount}
					exitOrdersCount={exitOrders.length}
					exitHeadsCount={exitHeadsCount}
				/>

				<PartnerSection
					title="Establecimientos de origen"
					actions={
						<Stack direction="row" spacing={2} alignItems="center">
							{farms.length > 5 && (
								<PartnerSectionAction label={`Ver todos (${farms.length})`} icon={null} onClick={onShowFarms} />
							)}
							<PartnerSectionAction label="Añadir establecimiento" onClick={onAddFarm} />
						</Stack>
					}
				>
					<SheetGrid minWidth={600}>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={{ ...headSx, minWidth: 180 }}>Establecimiento</TableCell>
								<TableCell sx={{ ...headSx, minWidth: 180 }}>Ubicación</TableCell>
								<TableCell sx={{ ...headSx, width: 160 }}>RENSPA</TableCell>
								<TableCell sx={{ ...headSx, width: 100, borderRight: 0 }}>Estado</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{farms.length === 0 && (
								<SheetGridEmptyRow colSpan={5}>
									Todavía no tiene establecimientos registrados.
								</SheetGridEmptyRow>
							)}
							{farms.slice(0, 5).map((farm: any, index: number) => (
								<TableRow key={farm.id ?? index} hover sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}>
									<TableCell sx={indexSx}>{index + 1}</TableCell>
									<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{farm.name}</TableCell>
									<TableCell sx={{ ...textCellSx, color: farmLocationLabel(farm) === EMPTY_PARTNER_VALUE ? 'text.disabled' : undefined }}>
										{farmLocationLabel(farm)}
									</TableCell>
									<TableCell sx={textCellSx}>
										<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: farm.renspa ? 'primary.main' : 'text.disabled' }}>
											{farm.renspa || EMPTY_PARTNER_VALUE}
										</Typography>
									</TableCell>
									<TableCell sx={{ ...textCellSx, borderRight: 0 }}>
										<Chip
											label={farm.is_active !== false ? 'Activa' : 'Inactiva'}
											size="small"
											color={farm.is_active !== false ? 'success' : 'default'}
											variant="outlined"
											sx={{ height: 20, fontSize: 'min', fontWeight: 600 }}
										/>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</SheetGrid>
				</PartnerSection>

				<PartnerRecentActivityPanels
					showDocsPanel={showDocsPanel}
					showOrdersPanel={showOrdersPanel}
					fiscalDocuments={fiscalDocuments}
					entryOrders={entryOrders}
					exitOrders={exitOrders}
					onShowDocuments={onShowDocuments}
					onShowOrders={onShowOrders}
				/>
			</Box>
		</Box>
	);
}
