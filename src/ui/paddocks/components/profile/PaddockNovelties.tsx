import type { ReactNode } from 'react';
import { Box, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useMalesAtRisk } from '@/features/male-exposure/useMalesAtRisk';
import ServiceIncidentCard from '@/ui/gestation/components/service-incidents/ServiceIncidentCard';
import MalesAtRiskNotice from '@/ui/herd/components/males-at-risk/MalesAtRiskNotice';
import { orderLink } from '@/ui/herd/utils/herdFormat';
import PaddockBullsMenu from '../bulls/PaddockBullsMenu';
import { serviceEnded, servingAwayLines, servingHereLines } from '../occupancy/servingBullsText';

/** How many things there are to tell about the paddock: the count of its tab. */
export function usePaddockNoveltyCount(paddock: PaddockOccupancy | null): number {
	const { data: males = [] } = useMalesAtRisk({ paddockId: paddock?.id });

	if (!paddock) return 0;

	return (
		paddock.openIncidents.length +
		Number(males.length > 0) +
		Number(paddock.service !== null) +
		Number(paddock.bullsServingAway.length > 0)
	);
}

interface PaddockNoveltiesProps {
	paddock: PaddockOccupancy;
	batchesById: Map<number, Batch>;
	canMove: boolean;
	canStartService: boolean;
}

const linkSx = { fontSize: '0.8125rem', fontWeight: 600 } as const;

/** What to know about the paddock today, one line each; nothing at all when there is nothing. */
export default function PaddockNovelties({ paddock, batchesById, canMove, canStartService }: PaddockNoveltiesProps) {
	const { data: males = [] } = useMalesAtRisk({ paddockId: paddock.id });
	const { service } = paddock;
	const away = paddock.bullsServingAway;

	return (
		<Box sx={{ '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
			{paddock.openIncidents.map((incident) => (
				<Box
					key={incident.id}
					sx={{ px: { xs: 2.5, md: 3.5 }, py: 1.5 }}
				>
					<ServiceIncidentCard
						incident={incident}
						readOnly={!canMove}
					/>
				</Box>
			))}

			{males.length > 0 && (
				<Box sx={{ px: { md: 0.5 }, pb: 2 }}>
					<MalesAtRiskNotice
						paddockId={paddock.id}
						batchOf={(id) => batchesById.get(id)}
					/>
				</Box>
			)}

			{service && (
				<NoveltyLine
					title={serviceEnded(service) ? 'Toros solos: el servicio terminó' : 'Servicio en curso'}
					lines={servingHereLines(paddock.bullsServingHere, service)}
				>
					<PaddockBullsMenu
						paddock={paddock}
						canAct={canStartService}
						sx={{ minWidth: 0, fontWeight: 600, textTransform: 'none' }}
					/>
					{[service, ...service.together].map((order) => (
						<Link
							key={order.orderId}
							component={RouterLink}
							to={orderLink('service_order', order.orderId) ?? ''}
							underline="hover"
							sx={linkSx}
						>
							{order.code}
						</Link>
					))}
				</NoveltyLine>
			)}

			{away.length > 0 && (
				<NoveltyLine
					title={`${away.length} ${away.length === 1 ? 'toro sirviendo' : 'toros sirviendo'} en otro potrero`}
					lines={[
						...servingAwayLines(away),
						'Siguen siendo de su lote; se cuentan en el potrero donde están.'
					]}
				/>
			)}
		</Box>
	);
}

function NoveltyLine({ title, lines, children }: { title: string; lines: string[]; children?: ReactNode }) {
	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'center',
				columnGap: 1.5,
				rowGap: 0.5,
				px: { xs: 2.5, md: 3.5 },
				py: 1.25
			}}
		>
			<FuseSvgIcon
				size={18}
				sx={{ color: 'text.secondary', flexShrink: 0 }}
			>
				heroicons-outline:information-circle
			</FuseSvgIcon>
			<Box sx={{ flex: '1 1 320px', minWidth: 0 }}>
				<Typography sx={{ fontSize: '0.8125rem', fontWeight: 600 }}>{title}</Typography>
				{lines.map((line) => (
					<Typography
						key={line}
						sx={{ fontSize: '0.78rem', color: 'text.secondary' }}
					>
						{line}
					</Typography>
				))}
			</Box>
			{children}
		</Box>
	);
}
