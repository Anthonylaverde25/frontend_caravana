import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BirthOrderSummary } from '@/features/birth-orders/types';
import { sheetUrl } from '../birthOrderFormat';

export interface BirthOrderRowHandlers {
	onOpen: (order: BirthOrderSummary) => void;
	onIssue: (order: BirthOrderSummary) => void;
	onExecute: (order: BirthOrderSummary) => void;
}

interface BirthOrderRowActionsProps extends BirthOrderRowHandlers {
	order: BirthOrderSummary;
}

const sheetLabel = (order: BirthOrderSummary): string => {
	if (order.is_editable) return 'Previsualizar planilla';

	return order.is_open ? 'Imprimir planilla PAR-01' : 'Ver planilla PAR-01';
};

/** What the order waits for: a draft is issued, an open one gets its round; a closed one is only read. */
export default function BirthOrderRowActions({ order, onOpen, onIssue, onExecute }: BirthOrderRowActionsProps) {
	const navigate = useNavigate();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const step = order.is_editable
		? { label: 'Emitir orden', run: onIssue }
		: order.is_open
			? { label: 'Registrar recorrida', run: onExecute }
			: null;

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
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%' }}>
			<Button
				variant={step ? 'soft' : 'text'}
				onClick={() => (step ? step.run(order) : onOpen(order))}
				sx={{ flex: 1, minWidth: 0, height: 30, minHeight: 30, px: 1, fontSize: 'support', fontWeight: 600, whiteSpace: 'nowrap' }}
			>
				{step?.label ?? 'Ver orden'}
			</Button>
			<Tooltip title="Más acciones">
				<IconButton
					aria-label={`Más acciones de ${order.code}`}
					aria-haspopup="menu"
					aria-expanded={menuAnchor !== null}
					onClick={(event) => setMenuAnchor(event.currentTarget)}
					sx={{ width: 30, height: 30, borderRadius: '6px', bgcolor: menuAnchor ? 'action.selected' : 'transparent' }}
				>
					<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			<Menu
				anchorEl={menuAnchor}
				open={menuAnchor !== null}
				onClose={() => setMenuAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { width: 240, borderRadius: '8px', mt: 0.5 } } }}
			>
				{item('Ver detalle de la orden', 'heroicons-outline:eye', () => onOpen(order))}
				{order.kind !== 'REGISTERED' &&
					item(sheetLabel(order), 'heroicons-outline:printer', () => navigate(sheetUrl(order.id)))}
			</Menu>
		</Box>
	);
}
