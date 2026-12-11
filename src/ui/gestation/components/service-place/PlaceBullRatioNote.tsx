import { Alert, Typography } from '@mui/material';
import { assessBullRatio } from '@/core/caravans/domain/rules/assessBullRatio';
import type { PlaceExposure } from './useServicePlaceStep';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The bull ratio with everything that goes out with the bulls once the place is answered (M2):
 * the bull step only counted the batch the wizard started from, and a batch added here changes it.
 */
export default function PlaceBullRatioNote({ exposure }: { exposure: PlaceExposure }) {
	if (exposure.bulls === 0 || exposure.females === 0) return null;

	const { ratio, level, warning } = assessBullRatio(exposure.bulls, exposure.females);
	const severity = level === 'LOW' || level === 'HIGH' ? 'warning' : level === 'OK' ? 'success' : 'info';
	const breakdown = exposure.lots.map((lot) => `${lot.name} ${lot.females}`).join(' + ');

	return (
		<Alert
			severity={severity}
			sx={{ fontSize: '0.8rem', py: 0.5, opacity: exposure.stale ? 0.6 : 1, transition: 'opacity .2s' }}
		>
			<Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
				{`${plural(exposure.bulls, 'toro', 'toros')} para ${plural(exposure.females, 'vientre', 'vientres')} · relación ${ratio.toLocaleString('es-AR')} %`}
			</Typography>
			<Typography sx={{ fontSize: '0.8rem' }}>
				{exposure.lots.length > 1 ? `Entran ${breakdown}.` : `Entran los vientres de ${exposure.lots[0].name}.`}
				{warning ? ` ${warning}` : ''}
			</Typography>
		</Alert>
	);
}
