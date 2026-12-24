import { Button, ButtonBase, Tooltip, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { serviceEnded } from './servingBullsText';

interface PaddockServiceBadgeProps {
	service: NonNullable<PaddockOccupancy['service']>;
}

/**
 * «En servicio · code» tab sitting astride the top-right border of the paddock detail panel,
 * matching Hacienda Propia's HerdBatchServiceTab. Clickable to open the active service order. Two
 * services sharing the paddock (a juntada) show both codes; the click opens the first.
 */
export function PaddockServiceBadge({ service }: PaddockServiceBadgeProps) {
	const navigate = useNavigate();
	const ended = serviceEnded(service);
	const tone = ended ? 'tone.neutral' : 'tone.progress';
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
					height: 24,
					px: 1.25,
					gap: 0.75,
					borderRadius: '6px',
					border: '1px solid',
					borderColor: `${tone}.main`,
					bgcolor: `${tone}.soft`,
					color: `${tone}.main`,
					boxShadow: '0 1px 2px rgba(16,24,40,.18)'
				}}
			>
				<FuseSvgIcon size={12}>heroicons-outline:fire</FuseSvgIcon>
				<Typography
					component="span"
					sx={{ fontSize: 'min', fontWeight: 600 }}
				>
					{ended ? 'Toros solos · servicio terminado' : 'En servicio'}
				</Typography>
				<Typography
					component="span"
					aria-hidden="true"
					sx={{ fontSize: 'min', opacity: 0.55 }}
				>
					·
				</Typography>
				<Typography
					component="span"
					sx={{ fontSize: 'min', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}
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
				fontSize: 'support',
				fontWeight: 600,
				textTransform: 'none',
				borderRadius: '6px',
				color: 'primary.main',
				bgcolor: 'primary.soft'
			}}
		>
			Soltar toros
		</Button>
	);
}
