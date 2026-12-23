import { useState } from 'react';
import { Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';

interface RemoveMeasurementDialogProps {
	title: string;
	/** Which one is taken out: "Se borra la medición de Costa del 05/12/2026, de 2,35 m." */
	message: string;
	pending: boolean;
	onRemove: () => Promise<unknown>;
	onClose: () => void;
}

/** Confirms taking out a measure of the water table recorded by mistake. */
export default function RemoveMeasurementDialog(props: RemoveMeasurementDialogProps) {
	const { title, message, pending, onRemove, onClose } = props;
	const { enqueueSnackbar } = useSnackbar();
	const [error, setError] = useState<string | null>(null);

	const remove = async () => {
		try {
			await onRemove();
			enqueueSnackbar('Medición borrada.', { variant: 'success' });
			onClose();
		} catch (failure) {
			setError(readApiErrors(failure, 'No se pudo borrar la medición.').domain);
		}
	};

	return (
		<CatalogDialogFrame
			open
			maxWidth="xs"
			title={title}
			onClose={onClose}
			onSubmit={remove}
			submitLabel="Borrar"
			pending={pending}
			error={error}
		>
			<Typography sx={{ fontSize: '0.875rem' }}>{`${message} No se puede deshacer.`}</Typography>
		</CatalogDialogFrame>
	);
}
