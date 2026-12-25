import { useEffect, useState } from 'react';
import { Alert, Button, MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useSnackbar } from 'notistack';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { useCreateMember, useInviteMember } from '@/features/members/hooks/useCompanyMembers';
import type { AccessCatalog, InviteResult, RoleCode } from '@/features/members/types';
import { assignableRoles } from './memberFormat';

type Mode = 'invite' | 'create';

interface AddMemberDialogProps {
	open: boolean;
	catalog: AccessCatalog | undefined;
	onClose: () => void;
}

const inputSx = { bgcolor: 'action.hover' };

/**
 * Two ways in: an invitation by mail (the person chooses their password) or an account created here
 * with an initial password that its holder replaces on first sign-in. After an invitation, its link
 * is shown once to share it by hand if the mail does not arrive.
 */
export default function AddMemberDialog({ open, catalog, onClose }: AddMemberDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const invite = useInviteMember();
	const create = useCreateMember();
	const roles = assignableRoles(catalog);
	const [mode, setMode] = useState<Mode>('invite');
	const [draft, setDraft] = useState({
		first_name: '',
		last_name: '',
		phone: '',
		email: '',
		password: '',
		role: '' as RoleCode | ''
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);
	const [result, setResult] = useState<InviteResult | null>(null);

	useEffect(() => {
		if (!open) return;
		setMode('invite');
		setDraft({
			first_name: '',
			last_name: '',
			phone: '',
			email: '',
			password: '',
			role: roles.find((r) => r.code === 'FOREMAN')?.code ?? roles[0]?.code ?? ''
		});
		setErrors({});
		setDomain(null);
		setResult(null);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open]);

	const set = (key: keyof typeof draft, value: string) => {
		setDraft((d) => ({ ...d, [key]: value }));
		setErrors(({ [key]: _cleared, ...rest }) => rest);
	};

	const submit = async () => {
		if (result) {
			onClose();
			return;
		}

		try {
			if (mode === 'invite') {
				setResult(await invite.mutateAsync({ email: draft.email, role: draft.role as RoleCode }));
			} else {
				const member = await create.mutateAsync({ ...draft, role: draft.role as RoleCode });
				enqueueSnackbar(`${member.user.name} ya puede entrar; al ingresar va a elegir su propia clave.`, {
					variant: 'success'
				});
				onClose();
			}
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo sumar al miembro.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return (
		<CatalogDialogFrame
			open={open}
			title={result ? 'Invitación creada' : 'Sumar un miembro'}
			onClose={onClose}
			onSubmit={submit}
			submitLabel={result ? 'Listo' : mode === 'invite' ? 'Enviar invitación' : 'Crear usuario'}
			pending={invite.isPending || create.isPending}
			error={domain}
		>
			{result ? (
				<Stack spacing={2}>
					<Alert
						severity={result.mail_sent ? 'success' : 'warning'}
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{result.mail_sent
							? `Le enviamos la invitación a ${result.invitation.email}.`
							: (result.mail_error ?? 'No se pudo enviar el correo.')}
					</Alert>
					<TextField
						label="Enlace de la invitación"
						variant="filled"
						fullWidth
						value={result.accept_url}
						InputProps={{ readOnly: true, sx: inputSx }}
						helperText="Se muestra sólo ahora. Vence el día indicado en la lista."
					/>
					<Button
						variant="text"
						onClick={() =>
							navigator.clipboard
								?.writeText(result.accept_url)
								.then(() => enqueueSnackbar('Enlace copiado.'))
						}
						sx={{ alignSelf: 'flex-start', fontWeight: 600, textTransform: 'none' }}
					>
						Copiar enlace
					</Button>
				</Stack>
			) : (
				<Stack spacing={2}>
					<ToggleButtonGroup
						exclusive
						size="small"
						value={mode}
						onChange={(_, value: Mode | null) => value && setMode(value)}
						sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, flex: 1 } }}
					>
						<ToggleButton value="invite">Invitar por correo</ToggleButton>
						<ToggleButton value="create">Crear con clave inicial</ToggleButton>
					</ToggleButtonGroup>
					<Alert
						severity="info"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{mode === 'invite'
							? 'Le llega un enlace para elegir su clave. Si ya tiene cuenta, se le suma esta empresa.'
							: 'Para quien no va a abrir el correo. Al primer ingreso el sistema le pide cambiar la clave.'}
					</Alert>
					{mode === 'create' && (
						<>
							<Stack direction="row" spacing={2}>
								<TextField
									label="Nombre"
									variant="filled"
									fullWidth
									value={draft.first_name}
									onChange={(e) => set('first_name', e.target.value)}
									InputProps={{ sx: inputSx }}
									error={!!errors.first_name}
									helperText={errors.first_name}
								/>
								<TextField
									label="Apellido"
									variant="filled"
									fullWidth
									value={draft.last_name}
									onChange={(e) => set('last_name', e.target.value)}
									InputProps={{ sx: inputSx }}
									error={!!errors.last_name}
									helperText={errors.last_name}
								/>
							</Stack>
							<TextField
								label="Teléfono"
								variant="filled"
								fullWidth
								value={draft.phone}
								onChange={(e) => set('phone', e.target.value)}
								InputProps={{ sx: inputSx }}
								error={!!errors.phone}
								helperText={errors.phone ?? 'Queda como dato de contacto del empleado.'}
							/>
						</>
					)}
					<TextField
						label="Correo"
						type="email"
						variant="filled"
						fullWidth
						value={draft.email}
						onChange={(e) => set('email', e.target.value)}
						InputProps={{ sx: inputSx }}
						error={!!errors.email}
						helperText={errors.email ?? 'Es con el que va a entrar.'}
					/>
					{mode === 'create' && (
						<TextField
							label="Clave inicial"
							variant="filled"
							fullWidth
							value={draft.password}
							onChange={(e) => set('password', e.target.value)}
							InputProps={{ sx: inputSx }}
							error={!!errors.password}
							helperText={
								errors.password ?? 'Al menos 8 caracteres. Pasásela en persona; después la cambia.'
							}
						/>
					)}
					<TextField
						select
						label="Rol"
						variant="filled"
						fullWidth
						value={draft.role}
						onChange={(e) => set('role', e.target.value)}
						InputProps={{ sx: inputSx }}
						error={!!errors.role}
						helperText={errors.role}
					>
						{roles.map((role) => (
							<MenuItem
								key={role.code}
								value={role.code}
							>
								{role.name}
							</MenuItem>
						))}
					</TextField>
				</Stack>
			)}
		</CatalogDialogFrame>
	);
}
