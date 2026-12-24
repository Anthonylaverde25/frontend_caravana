import { useMemo, useState } from 'react';
import { Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { PaddockCover } from '@/core/paddocks/domain/entities/PaddockCover';
import { sinceText, sowsOnStart } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { useForages } from '@/features/forages/hooks/useForages';
import { useCorrectCoverForages } from '@/features/paddocks/hooks/usePaddockCovers';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import CoverForagesField from './CoverForagesField';
import { useCoverPlants } from './useCoverPlants';

interface CorrectPlantsDialogProps {
	/** The current use of the paddock: a past one is history. */
	cover: PaddockCover;
	onClose: () => void;
}

/** «Corregir plantas»: the ones the current use really has. The paddock did not change: it stays open. */
export default function CorrectPlantsDialog({ cover, onClose }: CorrectPlantsDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { data: forages = [] } = useForages();
	const { mutateAsync, isPending } = useCorrectCoverForages(cover.paddockId, cover.id);
	const plants = useCoverPlants({
		landUse: cover.landUse,
		start: cover.startedOn,
		current: cover,
		initial: cover.forages.map((f) => f.forageId)
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);
	const options = useMemo(
		() => forages.filter((f) => f.isActive || cover.forages.some((had) => had.forageId === f.id)),
		[forages, cover]
	);

	/** Any change may settle what the last attempt refused. */
	const editing =
		<A extends unknown[]>(change: (...args: A) => void) =>
		(...args: A) => {
			setErrors({});
			setDomain(null);
			change(...args);
		};

	const save = async () => {
		const missing = plants.missing();

		if (cover.landUse === 'FORAGE' && plants.forageIds.length === 0) missing.forages = 'Elegí al menos un forraje.';

		setErrors(missing);
		setDomain(null);

		if (Object.keys(missing).length > 0) return;

		try {
			await mutateAsync(plants.draft());
			enqueueSnackbar('Plantas corregidas.', { variant: 'success' });
			onClose();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudieron corregir las plantas.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return (
		<CatalogDialogFrame
			open
			title="Corregir plantas"
			onClose={onClose}
			onSubmit={save}
			submitLabel="Guardar"
			pending={isPending}
			error={domain}
		>
			<Stack spacing={2.5}>
				<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
					{`${cover.landUseLabel}, ${sinceText(cover)}. El uso sigue igual: sólo cambian sus plantas.`}
					{cover.forages.length > 0 && ' Para sacar una, tocá la × al lado de su nombre.'}
					{sowsOnStart(cover.landUse) && ' Si sembraste algo nuevo, registrá un uso nuevo.'}
				</Typography>
				<CoverForagesField
					landUse={cover.landUse}
					options={options}
					plants={{
						...plants,
						setForageIds: editing(plants.setForageIds),
						setSowing: editing(plants.setSowing),
						setSown: editing(plants.setSown)
					}}
					current={cover}
					errors={errors}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
