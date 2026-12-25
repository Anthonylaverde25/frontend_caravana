import {
	Button,
	IconButton,
	Stack,
	TableCell,
	TableRow,
	Tooltip,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import ServiceOrdersStatusChip from './ServiceOrdersStatusChip';
import ServiceOrdersPhaseDetail from './ServiceOrdersPhaseDetail';
import PlannedOrderRowActions from './dialogs/planned/PlannedOrderRowActions';
import { getServiceOrderPhase, PHASE_LABELS } from '../../utils/serviceOrderPhase';
import { formatDate } from '../../../herd/utils/herdFormat';

interface ServiceOrdersTableRowProps {
	order: ServiceOrder;
	batchName: string;
	rowBg: string;
	cellSx: Record<string, any>;
	onView: (order: ServiceOrder) => void;
	onPrint: (order: ServiceOrder) => void;
	onShareWhatsApp: (order: ServiceOrder) => void;
	onApprove: (id: number) => void;
	onReject: (id: number) => void;
	onOpenInTray: (order: ServiceOrder) => void;
	isTransitioning: boolean;
}

export function ServiceOrdersTableRow({
	order,
	batchName,
	rowBg,
	cellSx,
	onView,
	onPrint,
	onShareWhatsApp,
	onApprove,
	onReject,
	onOpenInTray,
	isTransitioning
}: ServiceOrdersTableRowProps) {
	// A registered order was born ended: what it tells is the bulls that served, not the ones still there.
	const activeMales =
		order.kind === 'REGISTERED'
			? (order.all_male_caravan_ids?.length ?? 0)
			: order.male_details && order.male_details.length > 0
				? order.male_details.filter((d) => d.status === 'ACTIVE').length
				: (order.active_male_caravan_ids?.length ?? order.male_caravan_ids.length);
	const { phase, isOpen } = getServiceOrderPhase(order);
	const isReadyToClose = phase === 'READY_TO_CLOSE';

	return (
		<TableRow
			hover
			sx={{
				bgcolor: rowBg,
				transition: 'background-color 0.15s ease'
			}}
		>
			{/* Código */}
			<TableCell sx={cellSx}>
				<Typography
					variant="body2"
					onClick={() => onView(order)}
					sx={{
						fontWeight: 500,
						cursor: 'pointer',
						color: 'primary.main',
						'&:hover': { textDecoration: 'underline' }
					}}
				>
					#{order.code}
				</Typography>
			</TableCell>

			{/* Lote */}
			<TableCell sx={cellSx}>
				<Typography
					variant="body2"
					sx={{ fontWeight: 600 }}
				>
					{batchName}
				</Typography>
			</TableCell>

			{/* Toros */}
			<TableCell sx={cellSx}>
				{activeMales > 0 ? (
					<Typography variant="body2">
						{activeMales} {activeMales === 1 ? 'toro' : 'toros'}
					</Typography>
				) : (
					<Typography
						variant="body2"
						sx={{ color: 'text.secondary' }}
					>
						0 toros
					</Typography>
				)}
			</TableCell>

			{/* Vientres */}
			<TableCell sx={cellSx}>
				<Typography variant="body2">{order.female_caravan_ids.length} vientres</Typography>
			</TableCell>

			{/* Fecha Planificada */}
			<TableCell sx={cellSx}>
				{order.planned_start_date ? (
					<Typography
						variant="body2"
					>
						{formatDate(order.planned_start_date)}
					</Typography>
				) : (
					<Typography
						variant="body2"
						sx={{ color: 'text.secondary' }}
					>
						No aplica
					</Typography>
				)}
			</TableCell>

			{/* Estado */}
			<TableCell sx={cellSx}>
				<Stack spacing={0.5} alignItems="flex-start">
					<ServiceOrdersStatusChip order={order} />
					{order.kind === 'REGISTERED' && (
						<Typography variant="caption" sx={{ color: 'text.secondary' }}>Registrada</Typography>
					)}
					<ServiceOrdersPhaseDetail order={order} />
				</Stack>
			</TableCell>

			{/* Acciones */}
			<TableCell
				align="right"
				sx={{ ...cellSx, borderRight: 0, textAlign: 'right', whiteSpace: 'nowrap' }}
			>
				<Stack
					direction="row"
					spacing={0.5}
					alignItems="center"
					justifyContent="flex-end"
				>
					<Tooltip title="Ver detalle">
						<IconButton
							size="small"
							onClick={() => onView(order)}
							sx={{ height: 28, width: 28 }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:eye</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					<Tooltip title="Imprimir / Planilla">
						<IconButton
							size="small"
							onClick={() => onPrint(order)}
							sx={{ height: 28, width: 28 }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:printer</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					<Tooltip title="Compartir WhatsApp">
						<IconButton
							size="small"
							onClick={() => onShareWhatsApp(order)}
							sx={{ height: 28, width: 28, color: 'tone.done.main' }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					{/* PLANNED -> Start / Edit / Cancel */}
					{order.status === 'PLANNED' && <PlannedOrderRowActions order={order} />}

					{/* DRAFT -> Approve / Reject */}
					{order.status === 'DRAFT' && (
						<>
							<Button
								variant="soft"
								size="small"
								disabled={isTransitioning}
								onClick={() => onApprove(order.id)}
								sx={{
									fontWeight: 600,
									px: 1.5,
									borderRadius: '6px'
								}}
							>
								Aprobar
							</Button>
							<Tooltip title="Rechazar">
								<IconButton
									size="small"
									color="error"
									disabled={isTransitioning}
									onClick={() => onReject(order.id)}
									sx={{ height: 28, width: 28 }}
								>
									<FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
								</IconButton>
							</Tooltip>
						</>
					)}

					{/* Open order -> worked in the diagnosis tray (rounds, bull withdrawal, closing) */}
					{isOpen && (
						<Tooltip title={`Trabajar en bandeja de tacto · ${PHASE_LABELS[phase]}`}>
							<IconButton
								size="small"
								color={isReadyToClose ? 'success' : 'primary'}
								onClick={() => onOpenInTray(order)}
								sx={{ height: 28, width: 28 }}
							>
								<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>
							</IconButton>
						</Tooltip>
					)}
				</Stack>
			</TableCell>
		</TableRow>
	);
}

export default ServiceOrdersTableRow;
