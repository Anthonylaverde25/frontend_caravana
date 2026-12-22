import { type MouseEvent, type ReactNode, useState } from 'react';
import { Button, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { HEADER_BUTTON_SX } from './headerButtonSx';

export interface PaddockHeaderMenuItem {
	label: string;
	detail?: string;
	icon: string;
	onSelect: () => void;
}

export interface PaddockMenuTriggerProps {
	'aria-haspopup': 'menu';
	'aria-expanded': boolean;
	onClick: (event: MouseEvent<HTMLElement>) => void;
}

interface PaddockHeaderMenuProps {
	label: string;
	icon: string;
	items: PaddockHeaderMenuItem[];
	/** Another button for the same menu (the paddock page has its own); the text button by default. */
	renderTrigger?: (props: PaddockMenuTriggerProps) => ReactNode;
}

/** A header button that opens the actions of one kind; nothing when there are none. */
export default function PaddockHeaderMenu({ label, icon, items, renderTrigger }: PaddockHeaderMenuProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	if (items.length === 0) return null;

	const trigger: PaddockMenuTriggerProps = {
		'aria-haspopup': 'menu',
		'aria-expanded': anchor !== null,
		onClick: (event) => setAnchor(event.currentTarget)
	};

	return (
		<>
			{renderTrigger ? (
				renderTrigger(trigger)
			) : (
				<Button
					size="small"
					variant="text"
					color="inherit"
					{...trigger}
					startIcon={<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>}
					endIcon={<FuseSvgIcon size={14}>heroicons-outline:chevron-down</FuseSvgIcon>}
					sx={HEADER_BUTTON_SX}
				>
					{label}
				</Button>
			)}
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
