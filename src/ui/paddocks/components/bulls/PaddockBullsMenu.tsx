import { useState } from 'react';
import { Button, type SxProps, type Theme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import PaddockBullsActions, { type PaddockBullsAction } from './PaddockBullsActions';

interface PaddockBullsMenuProps {
	paddock: PaddockOccupancy;
	canAct: boolean;
	/** The look of the host's buttons (the /herd sheet uses outlined ones). */
	variant?: 'text' | 'outlined';
	sx?: SxProps<Theme>;
}

const TEXT_SX: SxProps<Theme> = {
	height: 34,
	px: 1.5,
	fontSize: '0.8125rem',
	fontWeight: 600,
	textTransform: 'none',
	borderRadius: '6px',
	bgcolor: 'action.hover',
	color: 'text.primary',
	'&:hover': { bgcolor: 'action.selected' }
};

/**
 * «Toros» of a paddock where bulls are loose: what can be done with them, per order (two in a
 * juntada). The order data and the dialogs load only once the menu is opened.
 */
export default function PaddockBullsMenu({ paddock, canAct, variant = 'text', sx }: PaddockBullsMenuProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const [action, setAction] = useState<PaddockBullsAction | null>(null);

	if (!paddock.service || !canAct) return null;

	const orders = [paddock.service, ...paddock.service.together];

	return (
		<>
			<Button
				size="small"
				variant={variant}
				color="inherit"
				startIcon={<FuseSvgIcon size={16}>heroicons-outline:fire</FuseSvgIcon>}
				endIcon={<FuseSvgIcon size={14}>heroicons-outline:chevron-down</FuseSvgIcon>}
				onClick={(e) => setAnchor(e.currentTarget)}
				sx={sx ?? TEXT_SX}
			>
				Toros
			</Button>
			{(anchor !== null || action !== null) && (
				<PaddockBullsActions
					orders={orders}
					anchor={anchor}
					onCloseMenu={() => setAnchor(null)}
					action={action}
					onAction={(next) => {
						setAnchor(null);
						setAction(next);
					}}
				/>
			)}
		</>
	);
}
