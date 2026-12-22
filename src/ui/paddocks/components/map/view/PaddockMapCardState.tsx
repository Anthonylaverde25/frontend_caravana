import { Box, Stack } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { restProgressLabel } from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { serviceEnded } from '../../occupancy/servingBullsText';

const TONES = {
	occupied: { bgcolor: '#FFEDD5', color: '#9A3412' },
	resting: { bgcolor: '#D1FAE5', color: '#065F46' },
	service: { bgcolor: 'transparent', color: '#C2410C', border: '1px solid currentColor' },
	alert: { bgcolor: '#FEF3C7', color: '#92400E' }
} as const;

function Tag({ tone, label }: { tone: keyof typeof TONES; label: string }) {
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
				...TONES[tone]
			}}
		>
			{label}
		</Box>
	);
}

/** State of the paddock today: occupied or resting, its service and its open alerts. */
export default function PaddockMapCardState({ paddock }: { paddock: PaddockOccupancy }) {
	const days = paddock.daysOccupied ?? 0;
	const { service } = paddock;
	const alerts = paddock.openIncidents.length;

	return (
		<Stack
			direction="row"
			flexWrap="wrap"
			useFlexGap
			spacing={0.75}
		>
			{paddock.isOccupied ? (
				<Tag
					tone="occupied"
					label={days === 0 ? 'Ocupado desde hoy' : `Ocupado hace ${daysLabel(days)}`}
				/>
			) : (
				<Tag
					tone="resting"
					label={restProgressLabel(paddock)}
				/>
			)}
			{service && (
				<Tag
					tone="service"
					label={`${serviceEnded(service) ? 'Toros solos' : 'En servicio'} · ${[service.code, ...service.together.map((t) => t.code)].join(' + ')}`}
				/>
			)}
			{alerts > 0 && (
				<Tag
					tone="alert"
					label={alerts === 1 ? '1 alerta' : `${alerts} alertas`}
				/>
			)}
		</Stack>
	);
}
