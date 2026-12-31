import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { useResolveServiceOrderIncident } from '@/features/gestation/hooks/useServiceOrders';
import {
	type ServiceIncident,
	useResolveServiceIncident,
	useSetAsideIncident
} from '@/features/gestation/hooks/useServiceIncidents';
import { apiErrorData } from '@/ui/gestation/utils/apiError';

/** What the incident card is asking for: a destination batch, the note that closes it, or when the bulls parted. */
export type IncidentStep = null | 'SET_ASIDE' | 'NOTE' | 'SEPARATED';

/**
 * The actions of one incident: «Apartarlas» to a batch, «Ya se separaron» (a crossing) or «Resolver»
 * (an incident of an order) with a note. Checked on click; the backend's answer shows on the card.
 */
export function useIncidentActions(incident: ServiceIncident) {
	const { enqueueSnackbar } = useSnackbar();
	const setAside = useSetAsideIncident();
	const resolveOrderless = useResolveServiceIncident();
	const resolveOfOrder = useResolveServiceOrderIncident();
	const [step, setStep] = useState<IncidentStep>(null);
	const [destination, setDestination] = useState<{ id: number; name: string } | null>(null);
	const [note, setNote] = useState('');
	const [error, setError] = useState<string | null>(null);

	const open = (next: IncidentStep) => {
		setStep(next);
		setDestination(null);
		setNote('');
		setError(null);
	};

	const run = async (action: () => Promise<unknown>, done: string) => {
		try {
			await action();
			enqueueSnackbar(done, { variant: 'success' });
			open(null);
		} catch (err) {
			setError(apiErrorData(err).message || 'No se pudo resolver la novedad.');
		}
	};

	const confirmSetAside = () => {
		if (!destination) return setError('Elegí el lote al que se apartan.');

		if (incident.service_order_id === null) return setError('La novedad no tiene orden.');

		return run(
			() =>
				setAside.mutateAsync({
					orderId: incident.service_order_id!,
					incidentId: incident.id,
					destinationBatchId: destination.id
				}),
			`Apartadas a ${destination.name}.`
		);
	};

	const confirmNote = () => {
		if (note.trim() === '') return setError('Escribí cómo se resolvió.');

		return incident.service_order_id === null
			? run(
					() => resolveOrderless.mutateAsync({ incidentId: incident.id, resolution: note.trim() }),
					'Novedad cerrada.'
				)
			: run(
					() =>
						resolveOfOrder.mutateAsync({
							orderId: incident.service_order_id!,
							incidentId: incident.id,
							resolution: note.trim()
						}),
					'Novedad resuelta.'
				);
	};

	const isPending = setAside.isPending || resolveOrderless.isPending || resolveOfOrder.isPending;

	return { step, open, destination, setDestination, note, setNote, error, confirmSetAside, confirmNote, isPending };
}
