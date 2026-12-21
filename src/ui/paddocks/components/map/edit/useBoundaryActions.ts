import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { GeoRing } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { useDrawPaddockBoundary, useRemovePaddockBoundary } from '@/features/paddocks/hooks/usePaddockBoundaries';
import { readApiErrors } from '@/ui/items/components/apiErrors';

/**
 * Saving and removing the outline of the chosen paddock. What the backend refuses (422) stays as
 * `error` until the outline changes; its warnings come back as snackbars, never as a block.
 */
export function useBoundaryActions(paddock: Paddock | null, ring: GeoRing | null, onDone: () => void) {
	const { enqueueSnackbar } = useSnackbar();
	const save = useDrawPaddockBoundary();
	const remove = useRemovePaddockBoundary();
	const [error, setError] = useState<string | null>(null);

	const submit = async () => {
		if (!paddock) return;

		if (!ring) {
			setError('Terminá el contorno antes de guardar.');
			return;
		}

		try {
			const result = await save.mutateAsync({ paddockId: paddock.id, ring });
			enqueueSnackbar(`Contorno de ${paddock.name} guardado: ${formatHa(result.boundary.measuredAreaHa)}.`, {
				variant: 'success'
			});
			result.warnings.forEach((w) => enqueueSnackbar(w.message, { variant: 'warning' }));
			onDone();
		} catch (e) {
			const { fields, domain } = readApiErrors(e, 'No se pudo guardar el contorno.');
			setError(fields.geometry ?? domain ?? Object.values(fields)[0] ?? null);
		}
	};

	/** The caller closes its confirmation either way. */
	const confirmRemove = async (): Promise<void> => {
		if (!paddock) return;

		try {
			await remove.mutateAsync(paddock.id);
			enqueueSnackbar(`Se borró el contorno de ${paddock.name}.`, { variant: 'success' });
			onDone();
		} catch (e) {
			setError(readApiErrors(e, 'No se pudo borrar el contorno.').domain);
		}
	};

	return { submit, confirmRemove, saving: save.isPending, removing: remove.isPending, error, setError };
}
