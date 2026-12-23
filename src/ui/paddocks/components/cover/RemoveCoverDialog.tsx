import { useState } from 'react';
import { Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { PaddockCover } from '@/core/paddocks/domain/entities/PaddockCover';
import { coverLabel, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { useRemovePaddockCover } from '@/features/paddocks/hooks/usePaddockCovers';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';

interface RemoveCoverDialogProps {
	cover: PaddockCover;
	/** The use this one closed when it was registered: it becomes current again. */
	reopens: PaddockCover | null;
	onClose: () => void;
}

/** Confirms taking out a use loaded by mistake, saying what the paddock is left with. */
export default function RemoveCoverDialog({ cover, reopens, onClose }: RemoveCoverDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useRemovePaddockCover(cover.paddockId);
	const [error, setError] = useState<string | null>(null);

	const remove = async () => {
		try {
			await mutateAsync(cover.id);
			enqueueSnackbar('Uso borrado.', { variant: 'success' });
			onClose();
		} catch (failure) {
			setError(readApiErrors(failure, 'No se pudo borrar el uso.').domain);
		}
	};

	const outcome = () => {
		if (!cover.isCurrent) return 'Ese período queda sin uso cargado.';

		return reopens ? `${coverLabel(reopens)} vuelve a ser el uso actual.` : 'El potrero queda sin uso cargado.';
	};

	return (
		<CatalogDialogFrame
			open
			maxWidth="xs"
			title="Borrar uso"
			onClose={onClose}
			onSubmit={remove}
			submitLabel="Borrar"
			pending={isPending}
			error={error}
		>
			<Typography sx={{ fontSize: '0.875rem' }}>
				{`Se borra ${coverLabel(cover)}, ${sinceText(cover)}. No se puede deshacer.`}
			</Typography>
			<Typography sx={{ mt: 1, fontSize: '0.875rem', color: 'text.secondary' }}>{outcome()}</Typography>
		</CatalogDialogFrame>
	);
}
