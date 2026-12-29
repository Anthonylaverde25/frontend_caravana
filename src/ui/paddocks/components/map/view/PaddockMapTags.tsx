import { Box, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { waterLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { serviceEnded } from '../../occupancy/servingBullsText';

const TAG_TONES = {
	occupied: { bgcolor: '#FFEDD5', color: '#9A3412' },
	resting: { bgcolor: '#D1FAE5', color: '#065F46' },
	service: { bgcolor: 'transparent', color: '#C2410C', border: '1px solid currentColor' },
	alert: { bgcolor: '#FEF3C7', color: '#92400E' },
	water: { bgcolor: '#DBEAFE', color: '#1E4E8C' }
} as const;

export type MapTagTone = keyof typeof TAG_TONES;

export function MapTag({ tone, label, icon }: { tone: MapTagTone; label: string; icon?: string }) {
	return (
		<Box
			component="span"
			sx={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: 0.5,
				px: 1.1,
				py: 0.4,
				borderRadius: '6px',
				fontSize: 'support',
				fontWeight: 600,
				lineHeight: 1.35,
				...TAG_TONES[tone]
			}}
		>
			{icon && (
				<FuseSvgIcon
					size={16}
					color="inherit"
				>
					{icon}
				</FuseSvgIcon>
			)}
			{label}
		</Box>
	);
}

/** The water, the service and the open alerts of the paddock; nothing without them. */
export default function PaddockMapTags({ paddock }: { paddock: PaddockOccupancy }) {
	const { service, waterlogging } = paddock;
	const alerts = paddock.openIncidents.length;

	if (!service && !waterlogging && alerts === 0) return null;

	return (
		<Stack
			direction="row"
			flexWrap="wrap"
			useFlexGap
			spacing={0.75}
		>
			{waterlogging && (
				<MapTag
					tone="water"
					label={waterLabel(waterlogging)}
				/>
			)}
			{service && (
				<MapTag
					tone="service"
					label={`${serviceEnded(service) ? 'Toros solos' : 'En servicio'} · ${[service.code, ...service.together.map((t) => t.code)].join(' + ')}`}
				/>
			)}
			{alerts > 0 && (
				<MapTag
					tone="alert"
					label={alerts === 1 ? '1 alerta' : `${alerts} alertas`}
				/>
			)}
		</Stack>
	);
}
