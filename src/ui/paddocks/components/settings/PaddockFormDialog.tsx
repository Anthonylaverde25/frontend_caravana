import { useEffect, useState } from 'react';
import { MenuItem, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { Paddock, PaddockDraft, PaddockKind } from '@/core/paddocks/domain/entities/Paddock';
import { useSavePaddock } from '@/features/paddocks/hooks/usePaddocks';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import AreaHelper from './PaddockAreaHelper';

interface PaddockFormDialogProps {
	open: boolean;
	onClose: () => void;
	/** Edit mode when given. */
	paddock?: Paddock;
	onSaved?: (paddock: Paddock) => void;
}

const inputSx = { bgcolor: 'action.hover' };
const EMPTY: PaddockDraft = { name: '', code: '', areaHa: '', kind: 'PASTURE', notes: '' };

const KIND_HELP: Record<PaddockKind, string> = {
	PASTURE: 'Una extensión de campo donde pastan los lotes.',
	PEN: 'Una instalación: encierre, manga, cuarentena. El lote sigue con su sistema de manejo.'
};

/** Name (unique), optional code and hectares, and whether it is a paddock or a pen (P4, P10). */
export default function PaddockFormDialog({ open, onClose, paddock, onSaved }: PaddockFormDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useSavePaddock();
	const [draft, setDraft] = useState<PaddockDraft>(EMPTY);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	useEffect(() => {
		if (!open) return;
		setDraft(
			paddock
				? { name: paddock.name, code: paddock.code ?? '', areaHa: paddock.areaHa ?? '', kind: paddock.kind, notes: paddock.notes ?? '' }
				: EMPTY
		);
		setErrors({});
		setDomain(null);
	}, [open, paddock]);

	const set = (key: keyof PaddockDraft, value: string) => {
		setDraft((d) => ({ ...d, [key]: value }));
		setErrors(({ [key === 'areaHa' ? 'area_ha' : key]: _cleared, ...rest }) => rest);
	};

	const submit = async () => {
		try {
			const saved = await mutateAsync({ id: paddock?.id ?? null, draft });
			enqueueSnackbar(paddock ? `${saved.name} actualizado.` : `${saved.name} creado.`, { variant: 'success' });
			onSaved?.(saved);
			onClose();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo guardar el potrero.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return (
		<CatalogDialogFrame open={open} title={paddock ? `Editar ${paddock.name}` : 'Nuevo potrero'} onClose={onClose} onSubmit={submit}
			submitLabel={paddock ? 'Guardar' : 'Crear potrero'} pending={isPending} error={domain}>
			<Stack spacing={2}>
				<TextField label="Nombre" variant="filled" fullWidth autoFocus value={draft.name} onChange={(e) => set('name', e.target.value)}
					InputProps={{ sx: inputSx }} error={!!errors.name} helperText={errors.name ?? 'Por ejemplo: Potrero Sur, Corral de encierre.'} />
				<TextField select label="Tipo" variant="filled" fullWidth value={draft.kind} onChange={(e) => set('kind', e.target.value)}
					InputProps={{ sx: inputSx }} error={!!errors.kind} helperText={errors.kind ?? KIND_HELP[draft.kind]}>
					<MenuItem value="PASTURE">Potrero</MenuItem>
					<MenuItem value="PEN">Corral</MenuItem>
				</TextField>
				<Stack direction="row" spacing={2}>
					<TextField label="Superficie (ha)" variant="filled" fullWidth value={draft.areaHa} onChange={(e) => set('areaHa', e.target.value)}
						InputProps={{ sx: inputSx }} inputProps={{ inputMode: 'decimal' }} error={!!errors.area_ha} helperText={errors.area_ha ?? <AreaHelper paddock={paddock} onUse={(ha) => set('areaHa', ha)} />} />
					<TextField label="Código" variant="filled" fullWidth value={draft.code} onChange={(e) => set('code', e.target.value)}
						InputProps={{ sx: inputSx }} error={!!errors.code} helperText={errors.code ?? 'Opcional, el del plano.'} />
				</Stack>
				<TextField label="Notas" variant="filled" fullWidth multiline minRows={2} value={draft.notes} onChange={(e) => set('notes', e.target.value)}
					InputProps={{ sx: inputSx }} error={!!errors.notes} helperText={errors.notes} />
			</Stack>
		</CatalogDialogFrame>
	);
}
