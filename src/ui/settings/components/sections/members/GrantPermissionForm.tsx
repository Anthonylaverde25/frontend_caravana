import { Button, MenuItem, Stack, TextField } from '@mui/material';
import type { AccessCatalog } from '@/features/members/types';
import { permissionLabel, tomorrow } from './memberFormat';

export interface GrantDraft {
	permission: string;
	reason: string;
	expiresAt: string;
}

interface GrantPermissionFormProps {
	catalog: AccessCatalog;
	/** Codes the viewer may grant and the member does not hold yet. */
	options: string[];
	draft: GrantDraft;
	errors: Record<string, string>;
	pending: boolean;
	onChange: (draft: GrantDraft) => void;
	onGrant: () => void;
}

const inputSx = { bgcolor: 'action.hover' };

/** One permission on top of the role: which, why, and until when (empty = no expiry). */
export default function GrantPermissionForm({
	catalog,
	options,
	draft,
	errors,
	pending,
	onChange,
	onGrant
}: GrantPermissionFormProps) {
	const set = (key: keyof GrantDraft, value: string) => onChange({ ...draft, [key]: value });

	return (
		<Stack
			direction={{ xs: 'column', md: 'row' }}
			spacing={1.5}
			alignItems={{ md: 'flex-start' }}
		>
			<TextField
				select
				label="Permiso"
				variant="filled"
				fullWidth
				value={draft.permission}
				onChange={(e) => set('permission', e.target.value)}
				InputProps={{ sx: inputSx }}
				error={!!errors.permission}
				helperText={
					errors.permission ?? (options.length === 0 ? 'No queda ningún permiso para dar.' : undefined)
				}
				sx={{ flex: 2 }}
			>
				{options.map((code) => (
					<MenuItem
						key={code}
						value={code}
					>
						{permissionLabel(catalog, code)}
					</MenuItem>
				))}
			</TextField>
			<TextField
				label="Motivo"
				variant="filled"
				fullWidth
				value={draft.reason}
				onChange={(e) => set('reason', e.target.value)}
				InputProps={{ sx: inputSx }}
				error={!!errors.reason}
				helperText={errors.reason ?? 'Opcional, queda registrado.'}
				sx={{ flex: 2 }}
			/>
			<TextField
				label="Vence"
				type="date"
				variant="filled"
				fullWidth
				value={draft.expiresAt}
				onChange={(e) => set('expiresAt', e.target.value)}
				InputLabelProps={{ shrink: true }}
				inputProps={{ min: tomorrow() }}
				InputProps={{ sx: inputSx }}
				error={!!errors.expires_at}
				helperText={errors.expires_at ?? 'Vacío: sin vencimiento.'}
				sx={{ flex: 1.2 }}
			/>
			<Button
				variant="contained"
				onClick={onGrant}
				disabled={pending}
				sx={{
					mt: { md: 1 },
					flexShrink: 0,
					bgcolor: 'primary.main',
					px: 3,
					fontWeight: 700,
					borderRadius: '6px',
					textTransform: 'none',
					boxShadow: 'none',
					'&:hover': { bgcolor: 'primary.dark' }
				}}
			>
				Dar permiso
			</Button>
		</Stack>
	);
}
