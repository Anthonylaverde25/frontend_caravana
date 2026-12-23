import { useState } from 'react';
import { useSnackbar } from 'notistack';
import type { PaddockWaterlogging, WaterloggingExtent } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import { parseHectares } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { useSavePaddockWaterlogging } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { readApiErrors } from '@/ui/items/components/apiErrors';

interface Options {
	paddock: { id: number; name: string };
	/** The record being corrected; null for a new one. */
	water: PaddockWaterlogging | null;
	/** The water already left: the day it did is asked too. */
	ended: boolean;
	onDone: () => void;
}

/** The form of an anegamiento: what was seen, what is missing, and saving it. */
export function useWaterloggingForm({ paddock, water, ended, onDone }: Options) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useSavePaddockWaterlogging(paddock.id);
	const [extent, setExtent] = useState<WaterloggingExtent | null>(water?.extent ?? null);
	const [startedOn, setStartedOn] = useState(water?.startedOn ?? (ended ? '' : todayIso()));
	const [endedOn, setEndedOn] = useState(water?.endedOn ?? '');
	const [area, setArea] = useState(water?.areaHa ? String(Number(water.areaHa)).replace('.', ',') : '');
	const [notes, setNotes] = useState(water?.notes ?? '');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	/** Any change may settle what the last attempt refused. */
	const editing =
		<V>(change: (value: V) => void) =>
		(value: V) => {
			setErrors({});
			setDomain(null);
			change(value);
		};

	const submit = async () => {
		const hectares = extent === 'PARTIAL' && area.trim() !== '' ? parseHectares(area) : null;
		const missing: Record<string, string> = {};

		if (!extent) missing.extent = 'Elegí cuánto tomó el agua.';

		if (!startedOn) missing.started_on = 'Indicá el primer día con agua.';

		if (ended && !endedOn) missing.ended_on = 'Indicá el primer día sin agua.';

		if (extent === 'PARTIAL' && area.trim() !== '' && hectares === null) {
			missing.area_ha = 'Las hectáreas tienen que ser un número mayor que cero.';
		}

		setErrors(missing);
		setDomain(null);

		if (!extent || Object.keys(missing).length > 0) return;

		try {
			await mutateAsync({
				id: water?.id ?? null,
				draft: {
					extent,
					startedOn,
					endedOn: ended ? endedOn : null,
					areaHa: hectares === null ? null : String(hectares),
					notes: notes.trim() || null
				}
			});
			enqueueSnackbar(
				water || ended
					? `Anegamiento de ${paddock.name} guardado.`
					: `${paddock.name} quedó marcado como anegado.`,
				{ variant: 'success' }
			);
			onDone();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo guardar el anegamiento.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return {
		values: { extent, startedOn, endedOn, area, notes },
		errors,
		domain,
		isPending,
		setExtent: editing(setExtent),
		setStartedOn: editing(setStartedOn),
		setEndedOn: editing(setEndedOn),
		setArea: editing(setArea),
		setNotes: editing(setNotes),
		submit
	};
}
