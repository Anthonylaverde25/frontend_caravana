import { useState } from 'react';
import { useSnackbar } from 'notistack';
import type { PaddockCover, PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import { proposedSowing } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { useRegisterPaddockCover } from '@/features/paddocks/hooks/usePaddockCovers';
import { readApiErrors } from '@/ui/items/components/apiErrors';

interface Options {
	paddock: { id: number; name: string };
	current: PaddockCover | null;
	/** A use that already ended: it goes to the history and leaves the current one as it is. */
	past: boolean;
	/** Proposed end of a past use: the start of the oldest one on record. */
	pastEnd: string | null;
	onDone: () => void;
}

/** The form of «Registrar uso»: what is declared, the sowing dates proposed for it, and saving it. */
export function useRegisterCoverForm({ paddock, current, past, pastEnd, onDone }: Options) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useRegisterPaddockCover(paddock.id);
	const [landUse, setLandUse] = useState<PaddockLandUse | null>(null);
	const [forageIds, setForageIds] = useState<number[]>([]);
	/** Only the sowing dates the person wrote; the others follow the proposal. */
	const [sownOn, setSownOn] = useState<Record<number, string>>({});
	const [startedOn, setStartedOn] = useState(past ? '' : todayIso());
	const [startUnknown, setStartUnknown] = useState(false);
	const [endedOn, setEndedOn] = useState(past ? (pastEnd ?? '') : '');
	const [notes, setNotes] = useState('');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	const start = startUnknown ? null : startedOn || null;
	const sowingOf = (forageId: number): string =>
		sownOn[forageId] ?? proposedSowing(forageId, landUse, start, past ? null : current) ?? '';

	/** Any change may settle what the last attempt refused. */
	const editing =
		<A extends unknown[]>(change: (...args: A) => void) =>
		(...args: A) => {
			setErrors({});
			setDomain(null);
			change(...args);
		};

	const submit = async () => {
		const missing: Record<string, string> = {};

		if (!landUse) missing.land_use = 'Elegí para qué está el potrero.';

		if (!startUnknown && !startedOn) missing.started_on = 'Indicá desde cuándo.';

		if (past && !endedOn) missing.ended_on = 'Indicá hasta cuándo.';

		if (landUse === 'FORAGE' && forageIds.length === 0) missing.forages = 'Elegí al menos un forraje.';

		setErrors(missing);
		setDomain(null);

		if (!landUse || Object.keys(missing).length > 0) return;

		try {
			await mutateAsync({
				landUse,
				startedOn: start,
				endedOn: past ? endedOn : null,
				notes,
				forages: forageIds.map((forageId) => ({ forageId, sownOn: sowingOf(forageId) || null }))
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
		values: { landUse, forageIds, startedOn, startUnknown, endedOn, notes, start },
		errors,
		domain,
		isPending,
		sowingOf,
		setLandUse: editing(setLandUse),
		setForageIds: editing(setForageIds),
		setSowing: editing((forageId: number, date: string) => setSownOn((all) => ({ ...all, [forageId]: date }))),
		setStartedOn: editing(setStartedOn),
		setStartUnknown: editing(setStartUnknown),
		setEndedOn: editing(setEndedOn),
		setNotes: editing(setNotes),
		submit
	};
}
