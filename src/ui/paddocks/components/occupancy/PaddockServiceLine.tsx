import { Button, ButtonBase, Tooltip, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { SERVICE_COLOR } from '@/ui/herd/utils/herdFormat';
import { serviceEnded } from './servingBullsText';

interface PaddockServiceBadgeProps {
	service: NonNullable<PaddockOccupancy['service']>;
}

/**
 * "EN SERVICIO · code" tab sitting astride the top-right border of the paddock detail panel,
 * matching Hacienda Propia's HerdBatchServiceTab. Clickable to open the active service order. Two
 * services sharing the paddock (a juntada) show both codes; the click opens the first.
 */
export function PaddockServiceBadge({ service }: PaddockServiceBadgeProps) {
	const navigate = useNavigate();
	const ended = serviceEnded(service);
	const endedOn = service.endedOn?.split('-').reverse().join('/');

	return (
		<Tooltip
			title={
				ended
					? `Servicio terminado el ${endedOn}: los toros siguen acá hasta que registres el retiro o una orden nueva los tome.`
					: service.together.length > 0
						? `Servicios juntos en este potrero: ${[service.code, ...service.together.map((t) => t.code)].join(' y ')}`
						: 'Ver orden de servicio'
			}
		>
			<ButtonBase
				onClick={() => navigate(`/gestation/services/conventional?orderId=${service.orderId}`)}
				sx={{
					position: 'absolute',
					top: -11,
					right: 24,
					zIndex: 3,
					height: 22,
					px: 1.25,
					gap: 0.75,
					borderRadius: '6px',
					bgcolor: ended ? '#64748B' : SERVICE_COLOR,
					color: '#FFFFFF',
					boxShadow: '0 1px 2px rgba(16,24,40,.18)',
					'&:hover': { bgcolor: ended ? '#475569' : '#9A3412' }
				}}
			>
				<FuseSvgIcon size={12}>heroicons-outline:fire</FuseSvgIcon>
				<Typography
					component="span"
					sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.04em' }}
				>
					{ended ? 'TOROS SOLOS · SERVICIO TERMINADO' : 'EN SERVICIO'}
				</Typography>
				<Typography
					component="span"
					aria-hidden="true"
					sx={{ fontSize: '0.68rem', opacity: 0.55 }}
				>
					·
				</Typography>
				<Typography
					component="span"
					sx={{ fontSize: '0.68rem', fontFamily: 'monospace', fontWeight: 600 }}
				>
					{[service.code, ...service.together.map((t) => t.code)].join(' + ')}
				</Typography>
			</ButtonBase>
		</Tooltip>
	);
}

interface PaddockServiceLineProps {
	paddock: PaddockOccupancy;
	canRelease: boolean;
	onRelease: () => void;
}

/**
 * «Soltar toros» action for a paddock with females and no running service (P18, P20).
 */
export default function PaddockServiceLine({ paddock, canRelease, onRelease }: PaddockServiceLineProps) {
	const withFemales = paddock.batches.filter((b) => b.females > 0);

	if (paddock.service || !canRelease || withFemales.length === 0) return null;

	return (
		<Button
			size="small"
			variant="text"
			startIcon={<FuseSvgIcon size={16}>heroicons-outline:heart</FuseSvgIcon>}
			onClick={onRelease}
			sx={{
				height: 34,
				px: 1.5,
				fontSize: '0.8125rem',
				fontWeight: 600,
				textTransform: 'none',
				borderRadius: '6px',
				color: 'success.dark',
				bgcolor: 'rgba(34, 197, 94, 0.1)',
				'&:hover': {
					bgcolor: 'rgba(34, 197, 94, 0.18)'
				}
			}}
		>
			Soltar toros
		</Button>
	);
}
