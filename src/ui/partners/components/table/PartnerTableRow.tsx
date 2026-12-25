import { useState } from 'react';
import {
	Box,
	Checkbox,
	IconButton,
	Link,
	ListItemIcon,
	ListItemText,
	Menu,
	MenuItem,
	TableCell,
	TableRow,
	Tooltip
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { StatusDot } from '@/components/status-tag/StatusTag';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import { formatCuit } from '@/core/shared/domain/cuit';
import { EMPTY_PARTNER_VALUE } from '../../utils/partnerFormat';
import { dealingsOf } from './partnersTableModel';

export interface PartnerTableHandlers {
	onOpen: (partner: Partner) => void;
	onAddFarm: (partnerId: number) => void;
	onViewDetails: (partnerId: number) => void;
	onEditRoles: (partner: Partner) => void;
	onEdit: (partner: Partner) => void;
}

interface PartnerTableRowProps extends PartnerTableHandlers {
	partner: Partner;
	index: number;
	selected: boolean;
	onToggleSelect: () => void;
	/** The row of its farms, under this one. */
	expanded: boolean;
	onToggleFarms: () => void;
}

/** One partner in one line, one fact per cell: the row opens its card, the count of farms lists them below. */
export default function PartnerTableRow({
	partner,
	index,
	selected,
	onToggleSelect,
	expanded,
	onToggleFarms,
	onOpen,
	onAddFarm,
	onViewDetails,
	onEditRoles,
	onEdit
}: PartnerTableRowProps) {
	const { cell, figure, indexSx, zebraBg, groupBg, selectedBg } = useListingCellStyles();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const farms = partner.farms?.length ?? 0;
	const contact = partner.default_contact;
	const zebra = index % 2 === 1 ? zebraBg : undefined;
	const textOf = (value: string | null | undefined) => (
		<TableCell
			title={value || undefined}
			sx={cell}
		>
			{value || EMPTY_PARTNER_VALUE}
		</TableCell>
	);
	const item = (label: string, icon: string, run: () => void) => (
		<MenuItem
			onClick={() => {
				setMenuAnchor(null);
				run();
			}}
		>
			<ListItemIcon>
				<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>
			</ListItemIcon>
			<ListItemText slotProps={{ primary: { sx: { fontSize: 'support' } } }}>{label}</ListItemText>
		</MenuItem>
	);

	return (
		<TableRow
			hover
			selected={selected}
			onClick={() => onOpen(partner)}
			sx={{ cursor: 'pointer', bgcolor: selected ? selectedBg : expanded ? groupBg : zebra }}
		>
			<TableCell
				onClick={(event) => event.stopPropagation()}
				sx={indexSx}
			>
				<Checkbox
					size="small"
					checked={selected}
					onChange={onToggleSelect}
					sx={{ p: 0.5 }}
					slotProps={{ input: { 'aria-label': `Elegir ${partner.name}` } }}
				/>
			</TableCell>
			<TableCell
				title={partner.name}
				sx={{ ...cell, fontWeight: 600 }}
			>
				{partner.name}
			</TableCell>
			{textOf(partner.commercial_name)}
			<TableCell sx={figure}>{formatCuit(partner.cuit)}</TableCell>
			{textOf(dealingsOf(partner))}
			<TableCell
				title={contact ? partner.getContactInfo() : 'Sin contacto cargado'}
				sx={cell}
			>
				{contact?.name || EMPTY_PARTNER_VALUE}
			</TableCell>
			<TableCell sx={figure}>{contact?.phone || EMPTY_PARTNER_VALUE}</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{farms > 0 ? (
					<Link
						component="button"
						type="button"
						underline="hover"
						aria-expanded={expanded}
						aria-label={`${expanded ? 'Ocultar' : 'Ver'} los campos de ${partner.name}`}
						onClick={(event) => {
							event.stopPropagation();
							onToggleFarms();
						}}
						sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 'inherit', fontWeight: 600 }}
					>
						<FuseSvgIcon
							size={14}
							sx={{ color: 'inherit', transition: 'transform 0.15s ease', transform: expanded ? 'rotate(90deg)' : 'none' }}
						>
							heroicons-outline:chevron-right
						</FuseSvgIcon>
						{farms}
					</Link>
				) : (
					farms
				)}
			</TableCell>
			<TableCell sx={cell}>
				<Box
					component="span"
					sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
				>
					<StatusDot tone={partner.is_active ? 'done' : 'neutral'} />
					{partner.is_active ? 'Activo' : 'Inactivo'}
				</Box>
			</TableCell>
			<TableCell
				onClick={(event) => event.stopPropagation()}
				sx={{ ...cell, px: 1, cursor: 'default' }}
			>
				<Box sx={{ display: 'flex', gap: 0.5 }}>
					<Tooltip title="Editar datos">
						<IconButton
							aria-label={`Editar los datos de ${partner.name}`}
							onClick={() => onEdit(partner)}
							sx={{ width: 30, height: 30, borderRadius: '6px' }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:pencil-square</FuseSvgIcon>
						</IconButton>
					</Tooltip>
					<Tooltip title="Más acciones">
						<IconButton
							aria-label={`Más acciones de ${partner.name}`}
							aria-haspopup="menu"
							aria-expanded={menuAnchor !== null}
							onClick={(event) => setMenuAnchor(event.currentTarget)}
							sx={{ width: 30, height: 30, borderRadius: '6px', bgcolor: menuAnchor ? 'action.selected' : 'transparent' }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
						</IconButton>
					</Tooltip>
				</Box>
				<Menu
					anchorEl={menuAnchor}
					open={menuAnchor !== null}
					onClose={() => setMenuAnchor(null)}
					anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
					transformOrigin={{ vertical: 'top', horizontal: 'right' }}
					slotProps={{ paper: { sx: { width: 240, borderRadius: '8px', mt: 0.5 } } }}
				>
					{item('Ver ficha completa', 'heroicons-outline:arrow-top-right-on-square', () => onViewDetails(partner.id))}
					{item('Editar qué vende o compra', 'heroicons-outline:tag', () => onEditRoles(partner))}
					{item('Agregar campo', 'heroicons-outline:plus', () => onAddFarm(partner.id))}
				</Menu>
			</TableCell>
		</TableRow>
	);
}
