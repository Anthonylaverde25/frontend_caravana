import { useSnackbar } from 'notistack';
import type { useTransferAssignments } from './useTransferAssignments';

interface Args {
	destination: ReturnType<typeof useTransferAssignments>;
	atChute: boolean;
	setAtChute: (value: boolean) => void;
	/** Opens the confirmation of "Transferir": moving now. */
	openConfirm: () => void;
}

/**
 * What the transfer sheet checks on click, never by disabling a button: animals ticked, each with
 * its batch, and a category known before moving now. Turning the chute off says what it emptied.
 */
export function useTransferSheetGuards({ destination, atChute, setAtChute, openConfirm }: Args) {
	const { enqueueSnackbar } = useSnackbar();

	const whenReady = (action: () => void) => () => {
		if (destination.moving.length === 0) {
			enqueueSnackbar('Elegí al menos un animal para transferir.', { variant: 'warning' });
			return;
		}

		if (!destination.ready) {
			enqueueSnackbar(`${destination.totals.missing} animal(es) sin lote destino: elegilo en su celda.`, {
				variant: 'warning'
			});
			return;
		}

		action();
	};

	// Moving now needs the category: with it left for the chute only an order can be issued.
	const transferNow = () => {
		if (atChute) {
			enqueueSnackbar(
				'Con la categoría para la manga, emití la orden: «Transferir» mueve ahora y necesita la categoría.',
				{ variant: 'warning' }
			);
			return;
		}

		openConfirm();
	};

	// Back to deciding now: a batch that does not take the animal's category is emptied, and said.
	const changeAtChute = (value: boolean) => {
		if (!value && destination.unfitWithCategory > 0) {
			enqueueSnackbar(
				`${destination.unfitWithCategory} lote(s) destino quedaron vacíos: no reciben la categoría destino del animal.`,
				{ variant: 'info' }
			);
		}

		setAtChute(value);
	};

	return { whenReady, transferNow, changeAtChute };
}
