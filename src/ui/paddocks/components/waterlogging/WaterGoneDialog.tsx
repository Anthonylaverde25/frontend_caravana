import { useState } from 'react';
import { Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { PaddockWaterlogging } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import { formatDate, todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { useSavePaddockWaterlogging } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import WaterDateField from './WaterDateField';

interface WaterGoneDialogProps {
	paddock: { id: number; name: string };
	water: PaddockWaterlogging;
	onClose: () => void;
}

/** «Ya no tiene agua»: one date ends the anegamiento, which stays in the history. */
export default function WaterGoneDialog({ paddock, water, onClose }: WaterGoneDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useSavePaddockWaterlogging(paddock.id);
	const [endedOn, setEndedOn] = useState(todayIso());
	const [error, setError] = useState<string | null>(null);
	const [domain, setDomain] = useState<string | null>(null);

	const submit = async () => {
		if (!endedOn) {
			setError('Indicá el primer día sin agua.');
			return;
		}

		const { extent, startedOn, areaHa, notes } = water;

		try {
			await mutateAsync({ id: water.id, draft: { extent, startedOn, endedOn, areaHa, notes } });
			enqueueSnackbar(`${paddock.name} ya no figura anegado.`, { variant: 'success' });
			onClose();
		} catch (failure) {
			const { fields, domain: message } = readApiErrors(failure, 'No se pudo guardar.');
			const [field] = Object.values(fields);
			setError(fields.ended_on ?? null);
			setDomain(fields.ended_on ? null : (message ?? field ?? null));
		}
	};

	return (
		<CatalogDialogFrame
			open
			maxWidth="xs"
			title={`${paddock.name} ya no tiene agua`}
			onClose={onClose}
			onSubmit={submit}
			submitLabel="Guardar"
			pending={isPending}
			error={domain}
		>
			<Stack spacing={2}>
				<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
					{`Figura anegado desde el ${formatDate(water.startedOn)}.`}
				</Typography>
				<WaterDateField
					label="Primer día sin agua"
					value={endedOn}
					onChange={(value) => {
						setError(null);
						setDomain(null);
						setEndedOn(value);
					}}
					error={error ?? undefined}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
