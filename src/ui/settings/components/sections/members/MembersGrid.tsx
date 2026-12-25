import { Chip, TableBody, TableCell, TableHead, TableRow, Tooltip, Box } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import type { CompanyMember, PendingInvitation } from '@/features/members/types';
import { formatDay } from './memberFormat';

interface MembersGridProps {
	members: CompanyMember[];
	invitations: PendingInvitation[];
	onChangeRole: (member: CompanyMember) => void;
	onPermissions: (member: CompanyMember) => void;
	onRemove: (member: CompanyMember) => void;
	onRevokeInvitation: (invitation: PendingInvitation) => void;
}

const COLUMNS = 6;

/**
 * One row per member, highest role first, then the invitations still waiting. The row action is
 * offered only when the rank rules allow it; otherwise the reason shows in its place.
 */
export default function MembersGrid({
	members,
	invitations,
	onChangeRole,
	onPermissions,
	onRemove,
	onRevokeInvitation
}: MembersGridProps) {
	const { headSx, indexSx, textCellSx } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={860}
			maxHeight={{ xs: 520, lg: 'calc(var(--page-height, 100vh) - 340px)' }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={headSx}>Usuario</TableCell>
					<TableCell sx={{ ...headSx, width: 150 }}>Rol</TableCell>
					<TableCell sx={{ ...headSx, width: 220 }}>Permisos sueltos</TableCell>
					<TableCell sx={{ ...headSx, width: 150 }}>Estado</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{members.length === 0 && invitations.length === 0 && (
					<SheetGridEmptyRow colSpan={COLUMNS}>Sin miembros.</SheetGridEmptyRow>
				)}
				{members.map((member, index) => (
					<TableRow
						key={`m-${member.id}`}
						hover
					>
						<TableCell sx={indexSx}>{index + 1}</TableCell>
						<TableCell sx={textCellSx}>
							<strong>{member.user.name}</strong>
							{member.is_self && ' (vos)'}
							<br />
							<Box component="span" sx={{ fontSize: 'min', color: 'text.secondary' }}>{member.user.email}</Box>
						</TableCell>
						<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{member.role.name}</TableCell>
						<TableCell sx={textCellSx}>
							{member.grants.length === 0
								? '—'
								: member.grants.map((grant) => (
										<Tooltip
											key={grant.id}
											title={grant.reason ?? ''}
										>
											<Chip
												size="small"
												variant="outlined"
												label={
													grant.expires_at
														? `${grant.name} · hasta ${formatDay(grant.expires_at)}`
														: grant.name
												}
												sx={{ mr: 0.5, mb: 0.25, height: 20, fontSize: 'min' }}
											/>
										</Tooltip>
									))}
						</TableCell>
						<TableCell
							sx={{ ...textCellSx, color: member.must_change_password ? 'warning.dark' : 'text.primary' }}
						>
							{member.must_change_password ? 'Clave provisoria' : 'Activo'}
						</TableCell>
						<SheetGridStatusCell>
							{member.can_manage ? (
								<RowActionsMenu
									actions={[
										{ label: 'Cambiar rol', onClick: () => onChangeRole(member) },
										{ label: 'Permisos sueltos', onClick: () => onPermissions(member) },
										{ label: 'Quitar de la empresa', onClick: () => onRemove(member) }
									]}
								/>
							) : (
								<Tooltip title={member.blocked_reason ?? ''}>
									<span>
										<FuseSvgIcon
											size={18}
											color="disabled"
										>
											heroicons-outline:lock-closed
										</FuseSvgIcon>
									</span>
								</Tooltip>
							)}
						</SheetGridStatusCell>
					</TableRow>
				))}
				{invitations.map((invitation, index) => (
					<TableRow
						key={`i-${invitation.id}`}
						hover
					>
						<TableCell sx={indexSx}>{members.length + index + 1}</TableCell>
						<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>{invitation.email}</TableCell>
						<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>
							{invitation.role.name ?? '—'}
						</TableCell>
						<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>—</TableCell>
						<TableCell sx={{ ...textCellSx, color: 'info.main' }}>
							Invitado · vence {formatDay(invitation.expires_at)}
						</TableCell>
						<SheetGridStatusCell>
							<RowActionsMenu
								actions={[
									{ label: 'Cancelar invitación', onClick: () => onRevokeInvitation(invitation) }
								]}
							/>
						</SheetGridStatusCell>
					</TableRow>
				))}
			</TableBody>
		</SheetGrid>
	);
}
