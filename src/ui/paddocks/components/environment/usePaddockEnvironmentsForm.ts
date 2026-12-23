import { useState } from 'react';
import { useSnackbar } from 'notistack';
import type { PaddockEnvironmentCode } from '@/core/paddocks/domain/entities/PaddockEnvironment';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import {
	environmentBalance,
	PADDOCK_ENVIRONMENTS,
	parseHectares
} from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { useSavePaddockEnvironments } from '@/features/paddocks/hooks/usePaddockEnvironments';
import { readApiErrors } from '@/ui/items/components/apiErrors';

/** The hectares written for each marked kind of land; one that is not here is not marked. */
type Marked = Partial<Record<PaddockEnvironmentCode, string>>;

const asTyped = (areaHa: string | null) =>
	areaHa === null ? '' : Number(areaHa).toLocaleString('es-AR', { useGrouping: false, maximumFractionDigits: 2 });

/** The form of «Ambiente»: which kinds of land the paddock has, how much of each, and saving them. */
export function usePaddockEnvironmentsForm(paddock: PaddockOccupancy, onDone: () => void) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useSavePaddockEnvironments(paddock.id);
	const [marked, setMarked] = useState<Marked>(() =>
		Object.fromEntries(paddock.environments.map((e) => [e.environment, asTyped(e.areaHa)]))
	);
	const [errors, setErrors] = useState<Marked>({});
	const [domain, setDomain] = useState<string | null>(null);

	const chosen = PADDOCK_ENVIRONMENTS.filter((code) => marked[code] !== undefined);
	const hectaresOf = (code: PaddockEnvironmentCode) => parseHectares(marked[code] ?? '');

	const change = (code: PaddockEnvironmentCode, hectares: string | undefined) => {
		setErrors({});
		setDomain(null);
		setMarked((all) => ({ ...all, [code]: hectares }));
	};

	const submit = async () => {
		const wrong = chosen.filter((code) => marked[code]?.trim() && hectaresOf(code) === null);
		setErrors(Object.fromEntries(wrong.map((code) => [code, 'Tiene que ser mayor que cero.'])));
		setDomain(null);

		if (wrong.length > 0) return;

		try {
			await mutateAsync(
				chosen.map((code) => ({ environment: code, areaHa: hectaresOf(code)?.toString() ?? null }))
			);
			enqueueSnackbar(`Ambiente de ${paddock.name} guardado.`, { variant: 'success' });
			onDone();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo guardar el ambiente.');
			const byRow = chosen.flatMap((code, index) => {
				const text = fields[`environments.${index}.area_ha`] ?? fields[`environments.${index}.environment`];
				return text ? [[code, text]] : [];
			});
			setErrors(Object.fromEntries(byRow));
			setDomain(message ?? (byRow.length === 0 ? Object.values(fields)[0] : null));
		}
	};

	return {
		marked,
		errors,
		domain,
		isPending,
		hectaresOf,
		balance: environmentBalance(chosen.map(hectaresOf), paddock.areaHa),
		toggle: (code: PaddockEnvironmentCode, on: boolean) => change(code, on ? '' : undefined),
		setHectares: (code: PaddockEnvironmentCode, hectares: string) => change(code, hectares),
		submit
	};
}
