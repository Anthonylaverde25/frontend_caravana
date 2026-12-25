import { useNavigate } from 'react-router';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { FiscalDocument } from '@/core/fiscal/domain/entities/FiscalDocument';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import type { ExitOrderSummary } from '@/features/exit-orders/types';
import PartnerSection, { PartnerSectionAction } from './PartnerSection';

interface PartnerRecentActivityPanelsProps {
	showDocsPanel: boolean;
	showOrdersPanel: boolean;
	fiscalDocuments: FiscalDocument[];
	entryOrders: EntryOrderSummary[];
	exitOrders: ExitOrderSummary[];
	onShowDocuments: () => void;
	onShowOrders: () => void;
}

/**
 * Two-column hairline-split summary panels for recent fiscal documents and livestock orders.
 */
export default function PartnerRecentActivityPanels({
	showDocsPanel,
	showOrdersPanel,
	fiscalDocuments,
	entryOrders,
	exitOrders,
	onShowDocuments,
	onShowOrders
}: PartnerRecentActivityPanelsProps) {
	const navigate = useNavigate();

	const recentOrders = [
		...entryOrders.map((o) => ({
			key: `in-${o.id}`,
			code: o.code,
			kind: 'Ingreso',
			date: o.purchase_date,
			heads: o.head_count ?? 0,
			status: o.status_label,
			route: `/entry-orders?orderId=${o.id}`
		})),
		...exitOrders.map((o) => ({
			key: `out-${o.id}`,
			code: o.code,
			kind: 'Egreso',
			date: o.exit_date,
			heads: o.exited_count || o.planned_head_count,
			status: o.status_label,
			route: `/exit-orders?orderId=${o.id}`
		}))
	]
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, 5);

	if (!showDocsPanel && !showOrdersPanel) return null;

	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: 'wrap',
				'& > *': { flex: '1 1 320px' },
				'& > * + *': {
					borderLeft: { md: 1 },
					borderTop: { xs: 1, md: 0 },
					borderColor: { xs: 'divider', md: 'divider' }
				}
			}}
		>
			{showDocsPanel && (
				<PartnerSection
					title="Últimos comprobantes"
					actions={<PartnerSectionAction label="Ver todos" icon={null} onClick={onShowDocuments} />}
				>
					{fiscalDocuments.length === 0 ? (
						<Typography variant="body2" color="text.secondary">
							Sin comprobantes registrados todavía.
						</Typography>
					) : (
						<Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
							{fiscalDocuments.slice(0, 5).map((doc) => (
								<Box
									key={doc.id}
									onClick={() => navigate(`/fiscal-documents/${doc.id}`)}
									sx={{
										py: 1,
										display: 'flex',
										justifyContent: 'space-between',
										alignItems: 'center',
										cursor: 'pointer',
										'&:hover': { bgcolor: 'action.hover' }
									}}
								>
									<Box sx={{ minWidth: 0 }}>
										<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
											{doc.formattedNumber}
										</Typography>
										<Typography variant="caption" color="text.secondary">
											{formatDate(doc.issuedAt)} · {doc.linesCount} renglones
										</Typography>
									</Box>
									<Typography sx={{ fontWeight: 600, fontSize: 'support', ml: 1.5 }}>
										{doc.type.sign < 0 ? '−' : ''}{formatMoney(doc.totalAmount)}
									</Typography>
								</Box>
							))}
						</Stack>
					)}
				</PartnerSection>
			)}

			{showOrdersPanel && (
				<PartnerSection
					title="Últimas órdenes de hacienda"
					actions={<PartnerSectionAction label="Ver todas" icon={null} onClick={onShowOrders} />}
				>
					{recentOrders.length === 0 ? (
						<Typography variant="body2" color="text.secondary">
							Sin órdenes de hacienda registradas todavía.
						</Typography>
					) : (
						<Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
							{recentOrders.map((order) => (
								<Box
									key={order.key}
									onClick={() => navigate(order.route)}
									sx={{
										py: 1,
										display: 'flex',
										justifyContent: 'space-between',
										alignItems: 'center',
										cursor: 'pointer',
										'&:hover': { bgcolor: 'action.hover' }
									}}
								>
									<Box sx={{ minWidth: 0 }}>
										<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
											{order.code}
										</Typography>
										<Typography variant="caption" color="text.secondary">
											{order.kind} · {formatDate(order.date)} · {order.heads} cab.
										</Typography>
									</Box>
									<Chip label={order.status} size="small" variant="outlined" sx={{ height: 20, fontSize: 'min', fontWeight: 600 }} />
								</Box>
							))}
						</Stack>
					)}
				</PartnerSection>
			)}
		</Box>
	);
}

