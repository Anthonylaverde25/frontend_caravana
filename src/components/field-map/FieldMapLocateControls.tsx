import { useState } from 'react';
import { Box, IconButton, Paper, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { useFieldMap } from './fieldMapContext';
import GoToCoordinatesDialog from './GoToCoordinatesDialog';

const ZOOM_ON_POINT = 15;

/**
 * «Mi ubicación» and «Ir a coordenadas» (RF6): how a producer reaches the field the first time. The
 * device position only moves the map; it is not sent anywhere.
 */
export default function FieldMapLocateControls({ below = false }: { below?: boolean }) {
	const map = useFieldMap();
	const { enqueueSnackbar } = useSnackbar();
	const [askCoordinates, setAskCoordinates] = useState(false);

	if (!map) return null;

	const locate = () => {
		if (!navigator.geolocation) {
			enqueueSnackbar('Este dispositivo no informa su ubicación.', { variant: 'warning' });
			return;
		}

		navigator.geolocation.getCurrentPosition(
			(position) =>
				map.flyTo({ center: [position.coords.longitude, position.coords.latitude], zoom: ZOOM_ON_POINT }),
			() =>
				enqueueSnackbar('No se pudo obtener tu ubicación. Revisá el permiso del navegador.', {
					variant: 'warning'
				}),
			{ enableHighAccuracy: true, timeout: 10000 }
		);
	};

	return (
		<>
			<Paper
				elevation={1}
				sx={{
					// Next to MapLibre's zoom buttons: under them, or above them when they are at the bottom.
					position: 'absolute',
					right: 10,
					...(below ? { bottom: 151 } : { top: 108 }),
					display: 'flex',
					flexDirection: 'column',
					borderRadius: '6px',
					zIndex: 1
				}}
			>
				<Tooltip
					title="Mi ubicación"
					placement="left"
				>
					<IconButton
						size="small"
						onClick={locate}
						aria-label="Mi ubicación"
					>
						<FuseSvgIcon size={18}>heroicons-outline:map-pin</FuseSvgIcon>
					</IconButton>
				</Tooltip>
				<Box sx={{ borderTop: 1, borderColor: 'divider' }} />
				<Tooltip
					title="Ir a coordenadas"
					placement="left"
				>
					<IconButton
						size="small"
						onClick={() => setAskCoordinates(true)}
						aria-label="Ir a coordenadas"
					>
						<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</Paper>
			<GoToCoordinatesDialog
				open={askCoordinates}
				onClose={() => setAskCoordinates(false)}
				onGo={(point) => map.flyTo({ center: point, zoom: ZOOM_ON_POINT })}
			/>
		</>
	);
}
