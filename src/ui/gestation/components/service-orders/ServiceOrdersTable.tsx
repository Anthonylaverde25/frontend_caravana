import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { type ServiceOrder, orderBatchLabel } from '@/features/gestation/hooks/useServiceOrders';
import ServiceOrdersTableRow from './ServiceOrdersTableRow';

interface ServiceOrdersTableProps {
	orders: ServiceOrder[];
	/** The batches it served; by default, as the order tells them. */
	batchNameOf?: (order: ServiceOrder) => string;
	onView: (order: ServiceOrder) => void;
	onPrint: (order: ServiceOrder) => void;
	onShareWhatsApp: (order: ServiceOrder) => void;
	onApprove: (id: number) => void;
	onReject: (id: number) => void;
	onOpenInTray: (order: ServiceOrder) => void;
	isTransitioning: boolean;
}

export function ServiceOrdersTable({
	orders,
	batchNameOf = orderBatchLabel,
	onView,
	onPrint,
	onShareWhatsApp,
	onApprove,
	onReject,
	onOpenInTray,
	isTransitioning
}: ServiceOrdersTableProps) {
	const { cellSx, headerBg, zebraBg } = useGridCellStyles();
	const headerCellStyle = {
		...cellSx,
		py: 1.25,
		px: 1.5,
		fontSize: 'support',
		fontWeight: 500,
		color: 'text.secondary',
		whiteSpace: 'nowrap' as const,
		bgcolor: headerBg
	};
	const bodyCellStyle = { ...cellSx, px: 1.5, py: 1.25 };

	if (orders.length === 0) {
		return (
			<Typography
				color="text.secondary"
				sx={{ p: 4, textAlign: 'center', fontSize: 'data' }}
			>
				No se encontraron órdenes de servicio con los filtros seleccionados.
			</Typography>
		);
	}

	return (
		<TableContainer>
			<Table
				size="small"
				sx={{ borderCollapse: 'collapse', minWidth: 900 }}
			>
				<TableHead>
					<TableRow>
						<TableCell sx={{ ...headerCellStyle, minWidth: 140 }}>Código</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 150 }}>Lote</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 90 }}>Toros</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 105 }}>Vientres</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 140 }}>Fecha Planificada</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 130 }}>Estado</TableCell>
						<TableCell
							align="right"
							sx={{ ...headerCellStyle, minWidth: 130, borderRight: 0, textAlign: 'right' }}
						>
							Acciones
						</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{orders.map((order, index) => {
						const rowBg = index % 2 === 1 ? zebraBg : 'inherit';

						return (
							<ServiceOrdersTableRow
								key={order.id}
								order={order}
								batchName={batchNameOf(order)}
								rowBg={rowBg}
								cellSx={bodyCellStyle}
								onView={onView}
								onPrint={onPrint}
								onShareWhatsApp={onShareWhatsApp}
								onApprove={onApprove}
								onReject={onReject}
								onOpenInTray={onOpenInTray}
								isTransitioning={isTransitioning}
							/>
						);
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
}

export default ServiceOrdersTable;
