import { Box, Link, TableCell, TableRow, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGridStatusCell } from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { coverLabel, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { daysLabel, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { EMPTY_VALUE, formatKg, SERVICE_COLOR } from '@/ui/herd/utils/herdFormat';
import { paddockProfilePath } from '@/ui/ximon/ximonRoutes';
import { serviceEnded } from '../occupancy/servingBullsText';
import WaterMark from '../waterlogging/WaterMark';
import { weighedHeads } from '../profile/paddockProfileModel';
import { daysInState } from './paddockTableModel';

interface PaddocksTableRowProps {
	paddock: PaddockOccupancy;
	index: number;
	from: string;
	onOpen: () => void;
}

const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

export default function PaddocksTableRow({ paddock, index, from, onOpen }: PaddocksTableRowProps) {
	const { indexSx, textCellSx, zebraBg, isDark } = useGridCellStyles();
	const cell = { ...textCellSx, ...ellipsis, height: 46 } as const;
	const figure = { ...cell, fontVariantNumeric: 'tabular-nums' } as const;
	const days = daysInState(paddock);
	const batchNames = paddock.batches.map((b) => b.name).join(', ');
	const { service, currentCover: cover } = paddock;
	const inService = service !== null && !serviceEnded(service);
	const orderCodes = service ? [service, ...service.together].map((order) => order.code).join(' + ') : null;
	const noUse = paddock.kind === 'PEN' ? EMPTY_VALUE : 'Sin uso cargado';
	const incidents = paddock.openIncidents.length;
	const weighed = weighedHeads(paddock);
	const noWeight = paddock.heads > 0 ? 'Sin pesar' : 'Sin animales';

	return (
		<TableRow
			hover
			onClick={onOpen}
			sx={{
				cursor: 'pointer',
				bgcolor: index % 2 === 1 ? zebraBg : undefined,
				// A paddock in service stands out from the rest, also under the pointer.
				...(inService && {
					bgcolor: alpha(SERVICE_COLOR, isDark ? 0.24 : 0.1),
					'&.MuiTableRow-hover:hover': { bgcolor: alpha(SERVICE_COLOR, isDark ? 0.32 : 0.16) }
				})
			}}
		>
			<TableCell sx={indexSx}>{index + 1}</TableCell>
			<TableCell sx={cell}>
				<Link
					component={RouterLink}
					to={paddockProfilePath(paddock.id)}
					state={{ from }}
					onClick={(event) => event.stopPropagation()}
					underline="hover"
					sx={{ fontWeight: 600 }}
				>
					{paddock.name}
				</Link>
				{paddock.kind === 'PEN' && (
					<Box
						component="span"
						sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
					>
						{' · corral'}
					</Box>
				)}
			</TableCell>
			<TableCell
				title={inService ? `En servicio: ${orderCodes}` : undefined}
				sx={cell}
			>
				<Box
					component="span"
					sx={{
						display: 'inline-block',
						width: 8,
						height: 8,
						mr: 1,
						borderRadius: '50%',
						border: 2,
						borderColor: paddock.isOccupied ? 'success.main' : 'text.disabled',
						bgcolor: paddock.isOccupied ? 'success.main' : 'transparent'
					}}
				/>
				{paddock.isOccupied ? 'Ocupado' : 'Libre'}
				{paddock.waterlogging && (
					<Box
						component="span"
						sx={{ ml: 1.25 }}
					>
						<WaterMark paddock={paddock} />
					</Box>
				)}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{days === null ? EMPTY_VALUE : days === 0 ? 'Hoy' : daysLabel(days)}
			</TableCell>
			<TableCell
				title={cover ? `${coverLabel(cover)}, ${sinceText(cover)}` : undefined}
				sx={{ ...cell, color: cover ? 'text.primary' : 'text.secondary' }}
			>
				{cover ? coverLabel(cover, true) : noUse}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{paddock.batches.length || EMPTY_VALUE}
			</TableCell>
			<TableCell
				title={batchNames}
				sx={{ ...cell, color: batchNames ? 'text.primary' : 'text.secondary' }}
			>
				{batchNames || 'Sin lotes'}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...figure, fontWeight: 600 }}
			>
				{paddock.heads || EMPTY_VALUE}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...figure, color: paddock.totalKg ? 'text.primary' : 'text.secondary' }}
			>
				{paddock.totalKg ? (
					<Tooltip title={`Suma de ${weighed.weighed} de ${weighed.heads} cabezas pesadas`}>
						<span>{formatKg(paddock.totalKg, 0)}</span>
					</Tooltip>
				) : (
					noWeight
				)}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{formatHa(paddock.areaHa) ?? EMPTY_VALUE}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{paddock.isOccupied && paddock.headsPerHa !== null
					? paddock.headsPerHa.toLocaleString('es-AR')
					: EMPTY_VALUE}
			</TableCell>
			<TableCell
				title={service && !inService ? `${orderCodes}: servicio terminado, quedan los toros solos` : undefined}
				sx={{
					...cell,
					// On the dark tint the service color is hard to read.
					color: !inService ? 'text.secondary' : isDark ? 'text.primary' : SERVICE_COLOR
				}}
			>
				{inService ? orderCodes : service ? 'Servicio terminado' : 'Sin servicio'}
			</TableCell>
			<SheetGridStatusCell
				warning={
					incidents > 0
						? `${incidents} ${incidents === 1 ? 'novedad abierta' : 'novedades abiertas'} del servicio`
						: undefined
				}
			>
				<FuseSvgIcon
					size={16}
					color="action"
				>
					heroicons-outline:chevron-right
				</FuseSvgIcon>
			</SheetGridStatusCell>
		</TableRow>
	);
}
