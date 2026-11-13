import { useEffect, useState } from 'react';
import { Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { useRemoveMember } from '@/features/members/hooks/useCompanyMembers';
import type { CompanyMember } from '@/features/members/types';

interface RemoveMemberDialogProps {
	member: CompanyMember | null;
	onClose: () => void;
}

/** Takes a member out of this company. Their account and their other companies stay. */
export default function RemoveMemberDialog({ member, onClose }: RemoveMemberDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useRemoveMember();
	const [domain, setDomain] = useState<string | null>(null);

	useEffect(() => setDomain(null), [member]);

	const submit = async () => {
		if (!member) return;

		try {
			await mutateAsync(member.id);
			enqueueSnackbar(`${member.user.name} ya no tiene acceso a la empresa.`, { variant: 'success' });
			onClose();
		} catch (error) {
			setDomain(readApiErrors(error, 'No se pudo quitar al miembro.').domain);
		}
	};

	return (
		<CatalogDialogFrame
			open={member !== null}
			title="Quitar de la empresa"
			onClose={onClose}
			onSubmit={submit}
			submitLabel="Quitar acceso"
			pending={isPending}
			error={domain}
		>
			<Typography variant="body2">
				<strong>{member?.user.name}</strong> deja de entrar a esta empresa y pierde sus permisos sueltos. Su
				cuenta sigue existiendo y conserva el acceso a otras empresas. Lo que registró queda en el historial.
			</Typography>
		</CatalogDialogFrame>
	);
}
