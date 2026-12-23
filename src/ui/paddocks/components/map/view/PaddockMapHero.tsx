import { Box, IconButton, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { nextActionLabel } from '@/core/paddocks/domain/rules/paddockMapRules';
import { formatHa, PADDOCK_KIND_LABEL } from '@/core/paddocks/domain/rules/paddockRules';
import { waterArea, waterLabel, waterSince } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { serviceEnded } from '../../occupancy/servingBullsText';
import PaddockMapFigures from './PaddockMapFigures';
import { readingOf } from './paddockMapReading';
import PaddockOutline from './PaddockOutline';

/** "En servicio con 2 toros, orden SO-2026-002": the bulls of other batches are in the heads but in no batch here. */
function serviceText({ service, bullsServingHere }: PaddockOccupancy): string | null {
	if (!service) return null;

	const bulls = bullsServingHere.length;
	const codes = [service.code, ...service.together.map((t) => t.code)];
	const state = serviceEnded(service) ? 'Servicio terminado' : 'En servicio';
	const withBulls = bulls === 0 ? '' : ` con ${bulls} ${bulls === 1 ? 'toro' : 'toros'}`;

	return `${state}${withBulls}, ${codes.length === 1 ? 'orden' : 'órdenes'} ${codes.join(' y ')}`;
}

/** Bulls of a batch here that serve elsewhere: in the batch, but not in the heads. */
function awayText({ bullsServingAway: { length } }: PaddockOccupancy): string | null {
	if (length === 0) return null;

	return length === 1 ? '1 toro está sirviendo en otro potrero' : `${length} toros están sirviendo en otro potrero`;
}

function alertsText({ openIncidents: { length } }: PaddockOccupancy): string | null {
	if (length === 0) return null;

	return length === 1 ? '1 alerta abierta' : `${length} alertas abiertas`;
}

/** "Anegado en parte: 30 de 80 ha con agua"; since when, if the title already says it is under water. */
function waterText({ waterlogging, areaHa, isOccupied }: PaddockOccupancy): string | null {
	if (waterlogging?.extent === 'TOTAL' && !isOccupied) return waterSince(waterlogging);

	return waterlogging && [waterLabel(waterlogging), waterArea(waterlogging, areaHa)].filter(Boolean).join(': ');
}

interface PaddockMapHeroProps {
	paddock: Paddock;
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	boundary: PaddockBoundary | null;
	/** Name of another paddock that can receive a batch today. */
	firstReady: string | null;
	onClose: () => void;
}

/** Top of the sheet, tinted with the color of its state: the paddock's shape, how it is and what it carries. */
export default function PaddockMapHero({ paddock, occupancy, boundary, firstReady, onClose }: PaddockMapHeroProps) {
	const { color, figure, caption, note, ratio } = readingOf(occupancy);
	const lines = occupancy
		? [
				{ icon: 'heroicons-outline:exclamation-triangle', text: alertsText(occupancy) },
				{ icon: 'lucide:droplets', text: waterText(occupancy) },
				{ icon: 'heroicons-outline:light-bulb', text: nextActionLabel(occupancy, firstReady) },
				{ icon: 'heroicons-outline:heart', text: serviceText(occupancy) },
				{ icon: 'heroicons-outline:arrow-up-right', text: awayText(occupancy) }
			].filter((line) => line.text !== null)
		: [];

	return (
		<Box
			sx={{
				display: 'flex',
				flexDirection: 'column',
				gap: 2,
				px: 3,
				pt: 2.5,
				pb: 2.5,
				bgcolor: alpha(color, 0.09)
			}}
		>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
				<PaddockOutline
					ring={boundary?.ring ?? null}
					color={color}
				/>
				<Box sx={{ flex: 1, minWidth: 0 }}>
					<Typography
						component="h2"
						sx={{ fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.3 }}
					>
						{paddock.name}
					</Typography>
					<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
						{formatHa(paddock.areaHa) ?? PADDOCK_KIND_LABEL[paddock.kind]}
					</Typography>
				</Box>
				<IconButton
					onClick={onClose}
					aria-label="Cerrar ficha"
					sx={{ alignSelf: 'flex-start', mt: -1, mr: -1.5, width: 44, height: 44 }}
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<Box>
				<Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
					<Typography sx={{ fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.25 }}>{figure}</Typography>
					<Typography sx={{ flex: 1, fontSize: '0.875rem' }}>{caption}</Typography>
					{note && <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>{note}</Typography>}
				</Box>
				{ratio !== undefined && (
					<Box sx={{ mt: 1, height: 6, borderRadius: '3px', bgcolor: alpha(color, 0.2), overflow: 'hidden' }}>
						<Box
							sx={{
								height: 6,
								borderRadius: '3px',
								width: `${Math.min(100, ratio * 100)}%`,
								bgcolor: color
							}}
						/>
					</Box>
				)}
				{lines.map(({ icon, text }) => (
					<Box
						key={icon}
						sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}
					>
						<FuseSvgIcon
							size={16}
							sx={{ color }}
						>
							{icon}
						</FuseSvgIcon>
						<Typography sx={{ fontSize: '0.875rem' }}>{text}</Typography>
					</Box>
				))}
			</Box>
			{occupancy?.isOccupied && <PaddockMapFigures paddock={occupancy} />}
		</Box>
	);
}
