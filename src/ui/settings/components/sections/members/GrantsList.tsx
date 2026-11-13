import { Box, Button, Stack, Typography } from '@mui/material';
import type { PermissionGrant } from '@/features/members/types';
import { formatDay } from './memberFormat';

interface GrantsListProps {
	grants: PermissionGrant[];
	pending: boolean;
	onRevoke: (grant: PermissionGrant) => void;
}

/** The single permissions in force, with who gave them, why and until when. */
export default function GrantsList({ grants, pending, onRevoke }: GrantsListProps) {
	if (grants.length === 0) {
		return (
			<Typography
				variant="body2"
				color="text.secondary"
			>
				No tiene permisos sueltos: hace sólo lo que su rol permite.
			</Typography>
		);
	}

	return (
		<Stack
			divider={
				<Box
					component="hr"
					sx={{ border: 0, borderTop: 1, borderColor: 'divider', m: 0 }}
				/>
			}
			sx={{ border: 1, borderColor: 'divider', borderRadius: '4px' }}
		>
			{grants.map((grant) => (
				<Stack
					key={grant.id}
					direction="row"
					alignItems="center"
					spacing={2}
					sx={{ px: 1.5, py: 1 }}
				>
					<Box sx={{ flex: 1, minWidth: 0 }}>
						<Typography sx={{ fontWeight: 600, fontSize: '0.85rem' }}>{grant.name}</Typography>
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{grant.expires_at ? `Hasta ${formatDay(grant.expires_at)}` : 'Sin vencimiento'}
							{grant.granted_by ? ` · lo dio ${grant.granted_by}` : ''}
							{grant.reason ? ` · ${grant.reason}` : ''}
						</Typography>
					</Box>
					<Button
						size="small"
						color="error"
						disabled={pending}
						onClick={() => onRevoke(grant)}
						sx={{ fontWeight: 600, textTransform: 'none' }}
					>
						Revocar
					</Button>
				</Stack>
			))}
		</Stack>
	);
}
