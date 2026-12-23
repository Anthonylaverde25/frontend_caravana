import { useState } from 'react';
import { MenuItem, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { Forage, ForageDraft } from '@/core/forages/domain/entities/Forage';
import { FORAGE_FAMILY_LABEL, LIFE_CYCLE_HELP, LIFE_CYCLE_LABEL } from '@/core/forages/domain/rules/forageRules';
import { useSaveForage } from '@/features/forages/hooks/useForages';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';

interface ForageFormDialogProps {
	onClose: () => void;
	/** Edit mode when given. */
	forage: Forage | null;
}

const slotProps = { input: { sx: { bgcolor: 'action.hover' } } } as const;

/** Fields the API names differently, to clear their error on change. */
const API_FIELD: Partial<Record<keyof ForageDraft, string>> = {
	scientificName: 'scientific_name',
	lifeCycle: 'life_cycle'
};

/** A forage of the company: name, family and whether it lasts one season or several years. */
export default function ForageFormDialog({ onClose, forage }: ForageFormDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useSaveForage();
	const [draft, setDraft] = useState<ForageDraft>({
		name: forage?.name ?? '',
		scientificName: forage?.scientificName ?? '',
		family: forage?.family ?? '',
		lifeCycle: forage?.lifeCycle ?? ''
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	const set = (key: keyof ForageDraft, value: string) => {
		setDraft((d) => ({ ...d, [key]: value }));
		setErrors(({ [API_FIELD[key] ?? key]: _cleared, ...rest }) => rest);
	};

	const submit = async () => {
		try {
			const saved = await mutateAsync({ id: forage?.id ?? null, draft });
			enqueueSnackbar(forage ? `${saved.name} actualizado.` : `${saved.name} agregado.`, { variant: 'success' });
			onClose();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo guardar el forraje.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return (
		<CatalogDialogFrame
			open
			title={forage ? `Editar ${forage.name}` : 'Nuevo forraje'}
			onClose={onClose}
			onSubmit={submit}
			submitLabel={forage ? 'Guardar' : 'Agregar forraje'}
			pending={isPending}
			error={domain}
		>
			<Stack spacing={2}>
				<TextField
					label="Nombre"
					variant="filled"
					fullWidth
					autoFocus
					value={draft.name}
					onChange={(e) => set('name', e.target.value)}
					slotProps={slotProps}
					error={!!errors.name}
					helperText={errors.name ?? 'Como lo conocés en el campo.'}
				/>
				<TextField
					select
					label="Duración"
					variant="filled"
					fullWidth
					value={draft.lifeCycle}
					onChange={(e) => set('lifeCycle', e.target.value)}
					slotProps={slotProps}
					error={!!errors.life_cycle}
					helperText={errors.life_cycle ?? (draft.lifeCycle ? LIFE_CYCLE_HELP[draft.lifeCycle] : ' ')}
				>
					{Object.entries(LIFE_CYCLE_LABEL).map(([value, label]) => (
						<MenuItem
							key={value}
							value={value}
						>
							{label}
						</MenuItem>
					))}
				</TextField>
				<TextField
					select
					label="Familia"
					variant="filled"
					fullWidth
					value={draft.family}
					onChange={(e) => set('family', e.target.value)}
					slotProps={slotProps}
					error={!!errors.family}
					helperText={errors.family}
				>
					{Object.entries(FORAGE_FAMILY_LABEL).map(([value, label]) => (
						<MenuItem
							key={value}
							value={value}
						>
							{label}
						</MenuItem>
					))}
				</TextField>
				<TextField
					label="Nombre científico"
					variant="filled"
					fullWidth
					value={draft.scientificName}
					onChange={(e) => set('scientificName', e.target.value)}
					slotProps={slotProps}
					error={!!errors.scientific_name}
					helperText={errors.scientific_name ?? 'Opcional.'}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
