import { useEffect, useMemo, useState } from 'react';
import { Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { useGrantPermission, useRevokePermission } from '@/features/members/hooks/useCompanyMembers';
import type { AccessCatalog, CompanyMember, PermissionGrant } from '@/features/members/types';
import PermissionsMatrix from './PermissionsMatrix';
import GrantPermissionForm, { GrantDraft } from './GrantPermissionForm';
import GrantsList from './GrantsList';

interface MemberPermissionsDialogProps {
	member: CompanyMember | null;
	catalog: AccessCatalog | undefined;
	onClose: () => void;
}

const EMPTY: GrantDraft = { permission: '', reason: '', expiresAt: '' };

/** The role's permissions of a submodule plus `view` whenever any other action is held. */
const withImpliedView = (codes: string[]): Set<string> => {
	const set = new Set(codes);
	codes.forEach((code) => set.add(code.replace(/\.[^.]+$/, '.view')));

	return set;
};

/**
 * Single permissions of one member: what their role already gives (read-only), what was granted
 * on top (revocable) and a form to grant one more, with a reason and an optional expiry.
 */
export default function MemberPermissionsDialog({ member, catalog, onClose }: MemberPermissionsDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const grant = useGrantPermission();
	const revoke = useRevokePermission();
	const [current, setCurrent] = useState<CompanyMember | null>(member);
	const [draft, setDraft] = useState<GrantDraft>(EMPTY);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	useEffect(() => {
		setCurrent(member);
		setDraft(EMPTY);
		setErrors({});
		setDomain(null);
	}, [member]);

	const fromRole = useMemo(
		() => withImpliedView(catalog?.roles.find((r) => r.code === current?.role.code)?.permissions ?? []),
		[catalog, current]
	);
	const grantable = useMemo(() => new Set(catalog?.grantable_permissions ?? []), [catalog]);
	const options = useMemo(
		() => [...grantable].filter((code) => !fromRole.has(code) && !current?.grants.some((g) => g.code === code)),
		[grantable, fromRole, current]
	);

	const fail = (error: unknown) => {
		const { fields, domain: message } = readApiErrors(error, 'No se pudo guardar el permiso.');
		setErrors(fields);
		setDomain(message);
	};

	const doGrant = async () => {
		if (!current) return;

		if (!draft.permission) {
			setErrors({ permission: 'Elegí qué permiso darle.' });
			return;
		}

		try {
			setCurrent(
				await grant.mutateAsync({
					memberId: current.id,
					permission: draft.permission,
					reason: draft.reason || null,
					expires_at: draft.expiresAt || null
				})
			);
			setDraft(EMPTY);
			setErrors({});
			setDomain(null);
			enqueueSnackbar('Permiso suelto dado.', { variant: 'success' });
		} catch (error) {
			fail(error);
		}
	};

	const doRevoke = async (target: PermissionGrant) => {
		if (!current) return;

		try {
			setCurrent(await revoke.mutateAsync({ memberId: current.id, grantId: target.id }));
			enqueueSnackbar(`Se revocó ${target.name}.`, { variant: 'success' });
		} catch (error) {
			fail(error);
		}
	};

	return (
		<CatalogDialogFrame
			open={member !== null}
			title={`Permisos de ${current?.user.name ?? ''} · ${current?.role.name ?? ''}`}
			onClose={onClose}
			onSubmit={onClose}
			submitLabel="Listo"
			error={domain}
			maxWidth="md"
		>
			{catalog && current && (
				<Stack spacing={2.5}>
					<PermissionsMatrix
						catalog={catalog}
						fromRole={fromRole}
						grants={current.grants}
						grantable={grantable}
						onPick={(code) => setDraft((d) => ({ ...d, permission: code }))}
					/>
					<Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>Dar un permiso suelto</Typography>
					<GrantPermissionForm
						catalog={catalog}
						options={options}
						draft={draft}
						errors={errors}
						pending={grant.isPending}
						onChange={setDraft}
						onGrant={doGrant}
					/>
					<Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>Permisos sueltos vigentes</Typography>
					<GrantsList
						grants={current.grants}
						pending={revoke.isPending}
						onRevoke={doRevoke}
					/>
				</Stack>
			)}
		</CatalogDialogFrame>
	);
}
