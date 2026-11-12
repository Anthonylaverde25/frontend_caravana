import { useSnackbar } from 'notistack';
import type { TransferAnimalRow } from './activityTransfer';
import type { TransferFacts } from './chute/ActivityTransferFactsCard';
import type { useTransferAssignments } from './useTransferAssignments';

interface Args {
	destination: ReturnType<typeof useTransferAssignments>;
	atChute: boolean;
	setAtChute: (value: boolean) => void;
	/** Opens the confirmation of "Transferir" (moving now) or of "Registrar". */
	openConfirm: () => void;
	/** Registering: the facts and the first row whose typed data cannot be sent. */
	register?: { facts: TransferFacts; today: string; invalidRow: TransferAnimalRow | null };
}

/**
 * What the transfer sheet checks on click, never by disabling a button: animals ticked, each with
 * its batch, and a category known before moving now. Turning the chute off says what it emptied.
 */
export function useTransferSheetGuards({ destination, atChute, setAtChute, openConfirm, register }: Args) {
	const { enqueueSnackbar } = useSnackbar();

	const whenReady = (action: () => void) => () => {
		if (destination.moving.length === 0) {
			enqueueSnackbar(`Elegí al menos un animal para ${register ? 'registrar' : 'transferir'}.`, { variant: 'warning' });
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

	// A registered movement needs its day, never a future one, and chute data that can be written.
	const registerNow = () => {
		if (!register) return;

		const warn = (message: string) => enqueueSnackbar(message, { variant: 'warning' });

		if (!register.facts.movementDate) return warn('Indicá la fecha en que se hizo el movimiento.');

		if (register.facts.movementDate > register.today) return warn('La fecha del movimiento no puede ser futura.');

		if (register.invalidRow) return warn(`Revisá los datos de manga de ${register.invalidRow.tag}: están en rojo.`);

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

	return { whenReady, transferNow, registerNow, changeAtChute };
}
