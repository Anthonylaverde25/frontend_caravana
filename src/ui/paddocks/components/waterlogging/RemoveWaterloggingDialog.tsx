import { useState } from 'react';
import { Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { PaddockWaterlogging } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { useRemovePaddockWaterlogging } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';

interface RemoveWaterloggingDialogProps {
	paddock: { id: number; name: string };
	water: PaddockWaterlogging;
	onClose: () => void;
}

/** Confirms taking out an anegamiento that never happened. */
export default function RemoveWaterloggingDialog({ paddock, water, onClose }: RemoveWaterloggingDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useRemovePaddockWaterlogging(paddock.id);
	const [error, setError] = useState<string | null>(null);

	const remove = async () => {
		try {
			await mutateAsync(water.id);
			enqueueSnackbar('Anegamiento borrado.', { variant: 'success' });
			onClose();
		} catch (failure) {
			setError(readApiErrors(failure, 'No se pudo borrar el anegamiento.').domain);
		}
	};
	const period = water.endedOn
		? `del ${formatDate(water.startedOn)} al ${formatDate(water.endedOn)}`
		: `que empezó el ${formatDate(water.startedOn)}`;

	return (
		<CatalogDialogFrame
			open
			maxWidth="xs"
			title="Borrar anegamiento"
			onClose={onClose}
			onSubmit={remove}
			submitLabel="Borrar"
			pending={isPending}
			error={error}
		>
			<Typography sx={{ fontSize: '0.875rem' }}>
				{`Se borra el anegamiento de ${paddock.name} ${period}. No se puede deshacer.`}
			</Typography>
			{water.isCurrent && (
				<Typography sx={{ mt: 1, fontSize: '0.875rem', color: 'text.secondary' }}>
					Si el potrero se secó, usá «Ya no tiene agua»: así queda en el historial.
				</Typography>
			)}
		</CatalogDialogFrame>
	);
}
