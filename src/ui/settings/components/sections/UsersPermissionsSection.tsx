import { useState } from 'react';
import { Alert, Button, CircularProgress, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { useAccessCatalog, useCompanyMembers, useRevokeInvitation } from '@/features/members/hooks/useCompanyMembers';
import type { CompanyMember } from '@/features/members/types';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import SettingsSection from '../SettingsSection';
import MembersGrid from './members/MembersGrid';
import AddMemberDialog from './members/AddMemberDialog';
import ChangeRoleDialog from './members/ChangeRoleDialog';
import RemoveMemberDialog from './members/RemoveMemberDialog';
import MemberPermissionsDialog from './members/MemberPermissionsDialog';

/**
 * "Usuarios y permisos": who enters the active company and what they may do. The owner and the
 * administrator manage it within their rank; the API applies the same rules.
 */
export default function UsersPermissionsSection() {
	const { enqueueSnackbar } = useSnackbar();
	const { data, isLoading, isError } = useCompanyMembers();
	const { data: catalog } = useAccessCatalog();
	const revokeInvitation = useRevokeInvitation();
	const [adding, setAdding] = useState(false);
	const [changingRole, setChangingRole] = useState<CompanyMember | null>(null);
	const [editingPermissions, setEditingPermissions] = useState<CompanyMember | null>(null);
	const [removing, setRemoving] = useState<CompanyMember | null>(null);

	return (
		<SettingsSection
			id="users"
			actions={
				<Button
					variant="contained"
					onClick={() => setAdding(true)}
					startIcon={<FuseSvgIcon size={20}>heroicons-outline:user-plus</FuseSvgIcon>}
					sx={{
						bgcolor: 'primary.main',
						borderRadius: '6px',
						px: 3,
						fontWeight: 600,
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					Sumar miembro
				</Button>
			}
		>
			<Stack spacing={2}>
				<Alert
					severity="info"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					Nadie puede cambiar su propio acceso ni el de alguien con su mismo rol o uno mayor. Los veterinarios
					se gestionan desde Sanidad.
				</Alert>
				{isLoading ? (
					<CircularProgress
						size={28}
						sx={{ alignSelf: 'center', my: 6 }}
					/>
				) : isError ? (
					<Alert
						severity="error"
						sx={{ borderRadius: '6px' }}
					>
						No se pudieron cargar los miembros.
					</Alert>
				) : (
					<MembersGrid
						members={data?.members ?? []}
						invitations={data?.invitations ?? []}
						onChangeRole={setChangingRole}
						onPermissions={setEditingPermissions}
						onRemove={setRemoving}
						onRevokeInvitation={(invitation) =>
							revokeInvitation
								.mutateAsync(invitation.id)
								.then(() =>
									enqueueSnackbar(`Se canceló la invitación a ${invitation.email}.`, {
										variant: 'success'
									})
								)
								.catch((error) => enqueueSnackbar(readApiErrors(error).domain, { variant: 'error' }))
						}
					/>
				)}
			</Stack>

			<AddMemberDialog
				open={adding}
				catalog={catalog}
				onClose={() => setAdding(false)}
			/>
			<ChangeRoleDialog
				member={changingRole}
				catalog={catalog}
				onClose={() => setChangingRole(null)}
			/>
			<MemberPermissionsDialog
				member={editingPermissions}
				catalog={catalog}
				onClose={() => setEditingPermissions(null)}
			/>
			<RemoveMemberDialog
				member={removing}
				onClose={() => setRemoving(null)}
			/>
		</SettingsSection>
	);
}
