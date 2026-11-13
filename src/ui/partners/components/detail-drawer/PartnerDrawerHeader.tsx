import { useState } from 'react';
import {
	Box,
	Button,
	Chip,
	IconButton,
	ListItemIcon,
	ListItemText,
	Menu,
	MenuItem,
	Stack,
	Tooltip,
	Typography
} from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { PARTNER_ROLE_LABELS, sortRoles } from '@/core/partners/domain/entities/PartnerRole';
import { formatCuit } from '@/core/shared/domain/cuit';
import { partnerKindLabel, partnerRoleTone, type PartnerChipTone } from '../../utils/partnerFormat';
import PartnerDrawerTabs, { type PartnerDrawerTab } from './PartnerDrawerTabs';

export type { PartnerDrawerTab } from './PartnerDrawerTabs';

interface PartnerDrawerHeaderProps {
	partner: Partner | null | undefined;
	fallbackName?: string | null;
	tab: PartnerDrawerTab;
	onTabChange: (tab: PartnerDrawerTab) => void;
	onClose: () => void;
	onOpenDetail: () => void;
	onEdit?: () => void;
	onEditRoles?: () => void;
	onAddFarm?: () => void;
}

const toneSx = (tone: PartnerChipTone) => (theme: Theme) => {
	const color =
		tone === 'success'
			? theme.palette.success.main
			: tone === 'info'
				? theme.palette.info.main
				: theme.palette.text.secondary;
	const text =
		tone === 'success'
			? theme.palette.success.dark
			: tone === 'info'
				? theme.palette.info.dark
				: theme.palette.text.secondary;

	return { height: 24, fontSize: '0.75rem', fontWeight: 600, color: text, bgcolor: alpha(color, 0.1) };
};

const iconButtonSx = {
	width: 36,
	height: 36,
	borderRadius: '6px',
	border: 1,
	borderColor: 'divider',
	color: 'text.secondary'
} as const;

const buttonBaseSx = {
	height: 36,
	borderRadius: '6px',
	textTransform: 'none',
	whiteSpace: 'nowrap',
	boxShadow: 'none'
} as const;

const separator = (
	<Typography component="span" aria-hidden="true" sx={{ color: 'divider', fontWeight: 700, fontSize: '0.75rem' }}>
		|
	</Typography>
);

/** Identity header of the partner drawer: identity, status/role chips, actions and tabs. */
export default function PartnerDrawerHeader({
	partner,
	fallbackName,
	tab,
	onTabChange,
	onClose,
	onOpenDetail,
	onEdit,
	onEditRoles,
	onAddFarm
}: PartnerDrawerHeaderProps) {
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const roles = partner ? sortRoles(partner.roles) : [];

	return (
		<Box sx={{ px: 2.5, pt: 2.5, borderBottom: 1, borderColor: 'divider' }}>
			<Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
				<Box sx={{ minWidth: 0 }}>
					<Typography variant="caption" sx={{ color: 'text.secondary' }}>
						{partner ? partnerKindLabel(partner) : 'Cliente / Proveedor'}
					</Typography>
					<Typography component="h2" sx={{ fontSize: '1.45rem', fontWeight: 600, lineHeight: 1.2 }}>
						{partner?.name ?? fallbackName ?? '—'}
					</Typography>
					{partner && (
						<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 0.5, fontSize: '0.75rem' }}>
							<Typography component="span" sx={{ fontFamily: 'monospace', fontSize: 'inherit', fontWeight: 700, color: 'primary.main' }}>
								{formatCuit(partner.cuit)}
							</Typography>
							{partner.commercial_name && (
								<>
									{separator}
									<Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 600, color: 'text.secondary' }}>
										{partner.commercial_name}
									</Typography>
								</>
							)}
							{partner.location && (
								<>
									{separator}
									<Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 500, color: 'text.secondary' }}>
										{partner.location}
									</Typography>
								</>
							)}
						</Stack>
					)}
				</Box>
				<IconButton aria-label="Cerrar" onClick={onClose} sx={{ color: 'primary.main' }}>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Stack>

			{partner && (
				<Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1.75 }}>
					<Chip label={partner.is_active ? 'Activo' : 'Inactivo'} size="small" sx={toneSx(partner.is_active ? 'success' : 'neutral')} />
					{roles.map((role) => (
						<Chip key={role} label={PARTNER_ROLE_LABELS[role]} size="small" sx={toneSx(partnerRoleTone(role))} />
					))}
				</Stack>
			)}

			{partner && (
				<Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.75 }}>
					<Button
						variant="contained"
						onClick={onOpenDetail}
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:eye</FuseSvgIcon>}
						sx={{ ...buttonBaseSx, px: 2.25, fontWeight: 700, bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' } }}
					>
						Ver ficha completa
					</Button>
					{onAddFarm && (
						<Button
							variant="outlined"
							color="inherit"
							onClick={onAddFarm}
							startIcon={<FuseSvgIcon size={17}>heroicons-outline:plus</FuseSvgIcon>}
							sx={{ ...buttonBaseSx, px: 1.75, fontWeight: 600, borderColor: 'divider', color: 'text.primary' }}
						>
							Añadir granja
						</Button>
					)}
					<Box sx={{ flexGrow: 1 }} />
					{onEdit && (
						<Tooltip title="Editar datos">
							<IconButton onClick={onEdit} aria-label="Editar datos" sx={iconButtonSx}>
								<FuseSvgIcon size={18}>heroicons-outline:pencil-square</FuseSvgIcon>
							</IconButton>
						</Tooltip>
					)}
					{onEditRoles && (
						<>
							<IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} aria-label="Más acciones" sx={iconButtonSx}>
								<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
							</IconButton>
							<Menu
								anchorEl={menuAnchor}
								open={Boolean(menuAnchor)}
								onClose={() => setMenuAnchor(null)}
								anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
								transformOrigin={{ vertical: 'top', horizontal: 'right' }}
							>
								<MenuItem onClick={() => { setMenuAnchor(null); onEditRoles(); }}>
									<ListItemIcon><FuseSvgIcon size={18}>heroicons-outline:tag</FuseSvgIcon></ListItemIcon>
									<ListItemText>Editar roles</ListItemText>
								</MenuItem>
							</Menu>
						</>
					)}
				</Stack>
			)}

			<PartnerDrawerTabs
				value={tab}
				disabled={!partner}
				contactsCount={partner?.contacts.length ?? 0}
				farmsCount={partner?.farms?.length ?? 0}
				onChange={onTabChange}
			/>
		</Box>
	);
}
