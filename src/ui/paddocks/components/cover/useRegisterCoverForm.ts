import { useState } from 'react';
import { useSnackbar } from 'notistack';
import type { PaddockCover, PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import type { PastUsePeriod } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { useRegisterPaddockCover } from '@/features/paddocks/hooks/usePaddockCovers';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { useCoverPlants } from './useCoverPlants';

interface Options {
	paddock: { id: number; name: string };
	current: PaddockCover | null;
	/** The period proposed for a use that already ended, which leaves the current one as it is. */
	past: PastUsePeriod | null;
	onDone: () => void;
}

/** The form of «Registrar uso»: what is declared, the sowing dates proposed for it, and saving it. */
export function useRegisterCoverForm({ paddock, current, past, onDone }: Options) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useRegisterPaddockCover(paddock.id);
	const [landUse, setLandUse] = useState<PaddockLandUse | null>(null);
	const [startedOn, setStartedOn] = useState(past ? (past.startedOn ?? '') : todayIso());
	const [startUnknown, setStartUnknown] = useState(false);
	const [endedOn, setEndedOn] = useState(past?.endedOn ?? '');
	const [notes, setNotes] = useState('');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	const start = startUnknown ? null : startedOn || null;
	const plants = useCoverPlants({ landUse, start, current: past ? null : current });

	/** Any change may settle what the last attempt refused. */
	const editing =
		<A extends unknown[]>(change: (...args: A) => void) =>
		(...args: A) => {
			setErrors({});
			setDomain(null);
			change(...args);
		};

	const submit = async () => {
		const missing: Record<string, string> = plants.missing();

		if (!landUse) missing.land_use = 'Elegí para qué está el potrero.';

		if (!startUnknown && !startedOn) missing.started_on = 'Indicá desde cuándo.';

		if (past && !endedOn) missing.ended_on = 'Indicá hasta cuándo.';

		if (landUse === 'FORAGE' && plants.forageIds.length === 0) missing.forages = 'Elegí al menos un forraje.';

		setErrors(missing);
		setDomain(null);

		if (!landUse || Object.keys(missing).length > 0) return;

		try {
			await mutateAsync({
				landUse,
				startedOn: start,
				endedOn: past ? endedOn : null,
				notes,
				forages: plants.draft()
			});
			enqueueSnackbar(`Uso de ${paddock.name} registrado.`, { variant: 'success' });
			onDone();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo registrar el uso.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return {
		values: { landUse, startedOn, startUnknown, endedOn, notes, start },
		errors,
		domain,
		isPending,
		plants: {
			...plants,
			setForageIds: editing(plants.setForageIds),
			setSowing: editing(plants.setSowing),
			setSown: editing(plants.setSown)
		},
		setLandUse: editing(setLandUse),
		setStartedOn: editing(setStartedOn),
		setStartUnknown: editing(setStartUnknown),
		setEndedOn: editing(setEndedOn),
		setNotes: editing(setNotes),
		submit
	};
}
