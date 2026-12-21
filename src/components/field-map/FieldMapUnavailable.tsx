import { Box, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export type FieldMapFailure = 'missing-key' | 'unauthorized' | 'unreachable' | 'unsupported';

const DETAIL: Record<FieldMapFailure, string> = {
	'missing-key': 'Falta configurar la clave de Esri para las fotos satelitales.',
	unauthorized: 'Esri rechazó la clave: puede haber vencido o no estar habilitada para esta dirección.',
	unreachable: 'No se pudieron traer las fotos satelitales. Revisá la conexión e intentá de nuevo.',
	unsupported: 'Este navegador no puede mostrar el mapa (necesita WebGL).'
};

interface FieldMapUnavailableProps {
	reason: FieldMapFailure;
}

/** Shown in place of the map when the imagery cannot load; the rest of the screen keeps working. */
export default function FieldMapUnavailable({ reason }: FieldMapUnavailableProps) {
	return (
		<Box
			role="status"
			sx={{
				position: 'absolute',
				inset: 0,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 1,
				px: 3,
				textAlign: 'center',
				bgcolor: 'action.hover'
			}}
		>
			<FuseSvgIcon
				size={28}
				color="disabled"
			>
				heroicons-outline:map
			</FuseSvgIcon>
			<Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>Mapa no disponible</Typography>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ maxWidth: 420 }}
			>
				{DETAIL[reason]}
			</Typography>
		</Box>
	);
}
