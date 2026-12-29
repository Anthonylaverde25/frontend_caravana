import { Box, Link, TableCell, TableRow } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { EMPTY_VALUE, orderLink } from '@/ui/herd/utils/herdFormat';
import PaddockBullsMenu from '../bulls/PaddockBullsMenu';
import { servingAwayLines } from '../occupancy/servingBullsText';
import { lineCellSx, lineDetailSx } from './lineTableSx';

const bullsLabel = (count: number) => (count === 1 ? '1 toro' : `${count} toros`);

const Detail = ({ children }: { children: string }) => (
	<Box
		component="span"
		sx={lineDetailSx}
	>
		{children}
	</Box>
);

/** Each order whose bulls are here, with them; a juntada has several. */
function servingOrders({ service, bullsServingHere }: PaddockOccupancy) {
	const orders = new Map<string, { orderId: number; endedOn: string | null }>();
	bullsServingHere.forEach((b) => orders.set(b.code, { orderId: b.orderId, endedOn: null }));
	(service ? [service, ...service.together] : []).forEach((s) => orders.set(s.code, s));

	return [...orders].map(([code, { orderId, endedOn }]) => {
		const bulls = bullsServingHere.filter((b) => b.code === code);

		return {
			code,
			orderId,
			endedOn,
			count: bulls.length,
			tags: bulls.map((b) => b.tag).join(', '),
			batches: [...new Set(bulls.map((b) => b.batchName).filter(Boolean))].join(', ')
		};
	});
}

interface PaddockServingRowsProps {
	paddock: PaddockOccupancy;
	canStartService: boolean;
	/** Hides a column on a phone. */
	wideOnly: object;
}

/** Under the batches: the bulls that are here for a service, and those of a batch here that serve elsewhere. */
export default function PaddockServingRows({ paddock, canStartService, wideOnly }: PaddockServingRowsProps) {
	const away = paddock.bullsServingAway;
	const quiet = { ...lineCellSx, color: 'text.secondary' } as const;

	return (
		<>
			{servingOrders(paddock).map((order, index) => (
				<TableRow key={order.code}>
					<TableCell sx={lineCellSx}>
						{order.endedOn
							? `${order.count > 0 ? bullsLabel(order.count) : 'Toros'} sin servicio, terminó el ${formatDate(order.endedOn)}`
							: order.count > 0
								? `${bullsLabel(order.count)} en servicio`
								: 'En servicio, sin toros'}
						{order.count > 0 && (
							<Detail>{`${order.tags}${order.batches ? `, de ${order.batches}` : ''}`}</Detail>
						)}
						<Link
							component={RouterLink}
							to={orderLink('service_order', order.orderId) ?? ''}
							underline="hover"
							sx={{ ...lineDetailSx, color: 'primary.main', width: 'fit-content' }}
						>
							{`Orden ${order.code}`}
						</Link>
					</TableCell>
					<TableCell
						align="right"
						sx={lineCellSx}
					>
						{order.count || EMPTY_VALUE}
					</TableCell>
					<TableCell
						align="right"
						sx={quiet}
					>
						No se suma
					</TableCell>
					<TableCell
						align="right"
						sx={{ ...quiet, ...wideOnly }}
					>
						{EMPTY_VALUE}
					</TableCell>
					<TableCell
						align="right"
						sx={lineCellSx}
					>
						{index === 0 && (
							<PaddockBullsMenu
								paddock={paddock}
								canAct={canStartService}
								sx={{
									p: 0,
									minWidth: 0,
									fontSize: 'support',
									fontWeight: 600,
									lineHeight: 1.6,
									textTransform: 'none',
									'&& .MuiButton-endIcon': { mr: 0 },
									'& .MuiButton-startIcon': { display: { xs: 'none', sm: 'inherit' } }
								}}
							/>
						)}
					</TableCell>
				</TableRow>
			))}
			{away.length > 0 && (
				<TableRow>
					<TableCell sx={lineCellSx}>
						{`${bullsLabel(away.length)} sirviendo en otro potrero`}
						{servingAwayLines(away).map((line) => (
							<Detail key={line}>{line}</Detail>
						))}
					</TableCell>
					<TableCell
						align="right"
						sx={lineCellSx}
					>
						{`−${away.length}`}
					</TableCell>
					<TableCell sx={lineCellSx} />
					<TableCell sx={{ ...lineCellSx, ...wideOnly }} />
					<TableCell sx={lineCellSx} />
				</TableRow>
			)}
		</>
	);
}
