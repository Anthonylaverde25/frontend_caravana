import { useEffect, useState } from 'react';
import { MenuItem, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { useChangeMemberRole } from '@/features/members/hooks/useCompanyMembers';
import type { AccessCatalog, CompanyMember, RoleCode } from '@/features/members/types';
import { assignableRoles } from './memberFormat';

interface ChangeRoleDialogProps {
	member: CompanyMember | null;
	catalog: AccessCatalog | undefined;
	onClose: () => void;
}

/** A member's role, among the ones the viewer may assign. Their single grants stay as they are. */
export default function ChangeRoleDialog({ member, catalog, onClose }: ChangeRoleDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useChangeMemberRole();
	const [role, setRole] = useState<RoleCode | ''>('');
	const [domain, setDomain] = useState<string | null>(null);

	useEffect(() => {
		setRole(member?.role.code ?? '');
		setDomain(null);
	}, [member]);

	const submit = async () => {
		if (!member || !role) return;

		try {
			const saved = await mutateAsync({ memberId: member.id, role: role as RoleCode });
			enqueueSnackbar(`${saved.user.name} ahora es ${saved.role.name}.`, { variant: 'success' });
			onClose();
		} catch (error) {
			setDomain(readApiErrors(error, 'No se pudo cambiar el rol.').domain);
		}
	};

	return (
		<CatalogDialogFrame
			open={member !== null}
			title={`Rol de ${member?.user.name ?? ''}`}
			onClose={onClose}
			onSubmit={submit}
			submitLabel="Guardar rol"
			pending={isPending}
			error={domain}
		>
			<TextField
				select
				label="Rol"
				variant="filled"
				fullWidth
				value={role}
				onChange={(e) => setRole(e.target.value as RoleCode)}
				InputProps={{ sx: { bgcolor: 'action.hover' } }}
				helperText="Cambia lo que puede hacer en esta empresa; sus permisos sueltos siguen vigentes."
			>
				{assignableRoles(catalog).map((option) => (
					<MenuItem
						key={option.code}
						value={option.code}
					>
						{option.name}
					</MenuItem>
				))}
			</TextField>
		</CatalogDialogFrame>
	);
}
