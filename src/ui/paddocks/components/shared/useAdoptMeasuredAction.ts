import { useSnackbar } from 'notistack';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { useAdoptMeasuredArea } from '@/features/paddocks/hooks/usePaddockBoundaries';
import { readApiErrors } from '@/ui/items/components/apiErrors';

/** «Usar las medidas» with its notice: the measured hectares become the declared surface (DI5). */
export function useAdoptMeasuredAction() {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useAdoptMeasuredArea();

	const adopt = async (paddock: Paddock) => {
		try {
			const saved = await mutateAsync(paddock);
			enqueueSnackbar(`${saved.name} queda con ${formatHa(saved.areaHa)}, las medidas en el mapa.`, {
				variant: 'success'
			});
		} catch (error) {
			enqueueSnackbar(
				readApiErrors(error, 'No se pudo cambiar la superficie.').domain ?? 'No se pudo cambiar la superficie.',
				{ variant: 'error' }
			);
		}
	};

	return { adopt, pending: isPending };
}
