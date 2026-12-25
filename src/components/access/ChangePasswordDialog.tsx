import { useEffect, useState } from 'react';
import { Alert, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { useChangeOwnPassword } from '@/features/access/useChangeOwnPassword';

interface ChangePasswordDialogProps {
	open: boolean;
	/** Provisional password: the user cannot skip it, so there is no closing it. */
	required?: boolean;
	onClose: () => void;
	onChanged?: () => void;
}

const inputSx = { bgcolor: 'action.hover' };

/** The signed-in user replaces their password: the current one, then the new one twice. */
export default function ChangePasswordDialog({
	open,
	required = false,
	onClose,
	onChanged
}: ChangePasswordDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useChangeOwnPassword();
	const [draft, setDraft] = useState({ current: '', password: '', confirmation: '' });
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	useEffect(() => {
		if (!open) return;
		setDraft({ current: '', password: '', confirmation: '' });
		setErrors({});
		setDomain(null);
	}, [open]);

	const set = (key: keyof typeof draft, value: string) => setDraft((d) => ({ ...d, [key]: value }));

	const submit = async () => {
		try {
			await mutateAsync({
				current_password: draft.current,
				password: draft.password,
				password_confirmation: draft.confirmation
			});
			enqueueSnackbar('Listo: tu clave nueva ya está activa.', { variant: 'success' });
			onChanged?.();
			onClose();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo cambiar la clave.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return (
		<CatalogDialogFrame
			open={open}
			title={required ? 'Elegí tu propia clave' : 'Cambiar clave'}
			onClose={onClose}
			dismissible={!required}
			onSubmit={submit}
			submitLabel="Guardar clave"
			pending={isPending}
			error={domain}
		>
			<Stack spacing={2}>
				{required && (
					<Alert
						severity="info"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						Tu usuario se creó con una clave inicial. Reemplazala por una que sólo vos conozcas para seguir.
					</Alert>
				)}
				<TextField
					type="password"
					label={required ? 'Clave inicial' : 'Clave actual'}
					variant="filled"
					fullWidth
					value={draft.current}
					onChange={(e) => set('current', e.target.value)}
					InputProps={{ sx: inputSx }}
					error={!!errors.current_password}
					helperText={errors.current_password}
				/>
				<TextField
					type="password"
					label="Clave nueva"
					variant="filled"
					fullWidth
					value={draft.password}
					onChange={(e) => set('password', e.target.value)}
					InputProps={{ sx: inputSx }}
					error={!!errors.password}
					helperText={errors.password ?? 'Al menos 8 caracteres.'}
				/>
				<TextField
					type="password"
					label="Repetir clave nueva"
					variant="filled"
					fullWidth
					value={draft.confirmation}
					onChange={(e) => set('confirmation', e.target.value)}
					InputProps={{ sx: inputSx }}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
