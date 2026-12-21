import { useState } from 'react';
import { TextField } from '@mui/material';
type LngLat = [number, number];
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { filledSx } from '@/ui/batches/components/external/externalFormParts';
import { parseLatLng } from './coordinates';

interface GoToCoordinatesDialogProps {
	open: boolean;
	onClose: () => void;
	onGo: (point: LngLat) => void;
}

/** «Ir a coordenadas»: pastes what Google Maps copies and flies there. Validated on click. */
export default function GoToCoordinatesDialog({ open, onClose, onGo }: GoToCoordinatesDialogProps) {
	const [text, setText] = useState('');
	const [error, setError] = useState<string | null>(null);

	const close = () => {
		setText('');
		setError(null);
		onClose();
	};

	const go = () => {
		const point = parseLatLng(text);

		if (!point) {
			setError('Pegá la latitud y la longitud como las copia Google Maps, por ejemplo -37.7640, -58.2985.');
			return;
		}

		onGo(point);
		close();
	};

	return (
		<CatalogDialogFrame
			open={open}
			title="Ir a coordenadas"
			onClose={close}
			onSubmit={go}
			submitLabel="Ir"
			maxWidth="xs"
		>
			<TextField
				autoFocus
				label="Latitud, longitud"
				placeholder="-37.7640, -58.2985"
				value={text}
				onChange={(e) => setText(e.target.value)}
				variant="filled"
				fullWidth
				error={!!error}
				helperText={
					error ?? 'En Google Maps, clic derecho sobre el campo y clic en las coordenadas para copiarlas.'
				}
				sx={filledSx}
			/>
		</CatalogDialogFrame>
	);
}
