import { Box, Stack } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { serviceEnded } from '../../occupancy/servingBullsText';

const TAG_TONES = {
	occupied: { bgcolor: '#FFEDD5', color: '#9A3412' },
	resting: { bgcolor: '#D1FAE5', color: '#065F46' },
	service: { bgcolor: 'transparent', color: '#C2410C', border: '1px solid currentColor' },
	alert: { bgcolor: '#FEF3C7', color: '#92400E' }
} as const;

export function MapTag({ tone, label }: { tone: keyof typeof TAG_TONES; label: string }) {
	return (
		<Box
			component="span"
			sx={{
				px: 1.1,
				py: 0.4,
				borderRadius: '6px',
				fontSize: '0.78rem',
				fontWeight: 600,
				lineHeight: 1.35,
				...TAG_TONES[tone]
			}}
		>
			{label}
		</Box>
	);
}

/** The service and the open alerts of the paddock; nothing without them. */
export default function PaddockMapTags({ paddock }: { paddock: PaddockOccupancy }) {
	const { service } = paddock;
	const alerts = paddock.openIncidents.length;

	if (!service && alerts === 0) return null;

	return (
		<Stack
			direction="row"
			flexWrap="wrap"
			useFlexGap
			spacing={0.75}
		>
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
