import { useState } from 'react';
import { Button, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { HEADER_BUTTON_SX } from './headerButtonSx';

export interface PaddockHeaderMenuItem {
	label: string;
	detail?: string;
	icon: string;
	onSelect: () => void;
}

interface PaddockHeaderMenuProps {
	label: string;
	icon: string;
	items: PaddockHeaderMenuItem[];
}

/** A header button that opens the actions of one kind; nothing when there are none. */
export default function PaddockHeaderMenu({ label, icon, items }: PaddockHeaderMenuProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	if (items.length === 0) return null;

	return (
		<>
			<Button
				size="small"
				variant="text"
				color="inherit"
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				startIcon={<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>}
				endIcon={<FuseSvgIcon size={14}>heroicons-outline:chevron-down</FuseSvgIcon>}
				onClick={(e) => setAnchor(e.currentTarget)}
				sx={HEADER_BUTTON_SX}
			>
				{label}
			</Button>
			<Menu
				anchorEl={anchor}
				open={anchor !== null}
				onClose={() => setAnchor(null)}
				slotProps={{ paper: { sx: { minWidth: 260 } } }}
			>
				{items.map((item) => (
					<MenuItem
						key={item.label}
						dense
						onClick={() => {
							setAnchor(null);
							item.onSelect();
						}}
					>
						<ListItemIcon>
							<FuseSvgIcon size={16}>{item.icon}</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText
							primary={item.label}
							secondary={item.detail}
						/>
					</MenuItem>
				))}
			</Menu>
		</>
	);
}
