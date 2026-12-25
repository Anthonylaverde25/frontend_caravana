import { type MouseEvent, type ReactNode, useState } from 'react';
import { Box, Button, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export interface DrawerMenuItem {
	label: string;
	detail?: string;
	icon: string;
	disabled?: boolean;
	onSelect: () => void;
}

/** The main action: it runs, or first asks on what among several. */
export type DrawerMainAction = { label: string } & (
	| { onClick: () => void; items?: undefined }
	| { items: DrawerMenuItem[]; onClick?: undefined }
);

interface DrawerActionsProps {
	/** Absent when the user may do nothing else here: opening the record takes its place. */
	main?: DrawerMainAction | null;
	openLabel: string;
	onOpen: () => void;
	moreItems: DrawerMenuItem[];
}

const buttonSx = {
	minHeight: 44,
	borderRadius: '8px',
	textTransform: 'none',
	fontWeight: 600,
	boxShadow: 'none',
	whiteSpace: 'nowrap'
} as const;

/** The buttons under a detail sheet: the main action, its full record and the rest under ⋮. */
export default function DrawerActions({ main, openLabel, onOpen, moreItems }: DrawerActionsProps) {
	return (
		<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, px: 3, py: 1.5, borderTop: 1, borderColor: 'divider' }}>
			{main && (
				<ActionMenu
					items={main.items ?? []}
					trigger={(openMenu, expanded) => (
						<Button
							variant="contained"
							onClick={main.onClick ?? openMenu}
							{...(main.items && { 'aria-haspopup': 'menu' as const, 'aria-expanded': expanded })}
							sx={{ ...buttonSx, flex: 1 }}
						>
							{main.label}
						</Button>
					)}
				/>
			)}
			<Button
				variant={main ? 'outlined' : 'contained'}
				color={main ? 'inherit' : 'primary'}
				onClick={onOpen}
				sx={{ ...buttonSx, px: 1.5, ...(main ? { borderColor: 'divider' } : { flex: 1 }) }}
			>
				{openLabel}
			</Button>
			{moreItems.length > 0 && (
				<ActionMenu
					items={moreItems}
					trigger={(openMenu, expanded) => (
						<IconButton
							onClick={openMenu}
							aria-label="Más acciones"
							aria-haspopup="menu"
							aria-expanded={expanded}
							sx={{
								width: 44,
								height: 44,
								// The theme caps icon buttons at 36 px.
								maxHeight: 44,
								borderRadius: '8px',
								border: 1,
								borderColor: 'divider',
								color: 'text.secondary'
							}}
						>
							<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
						</IconButton>
					)}
				/>
			)}
		</Box>
	);
}

interface ActionMenuProps {
	items: DrawerMenuItem[];
	trigger: (openMenu: (event: MouseEvent<HTMLElement>) => void, expanded: boolean) => ReactNode;
}

function ActionMenu({ items, trigger }: ActionMenuProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	return (
		<>
			{trigger((event) => setAnchor(event.currentTarget), anchor !== null)}
			<Menu
				anchorEl={anchor}
				open={anchor !== null}
				onClose={() => setAnchor(null)}
				anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
				transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				slotProps={{ paper: { sx: { minWidth: 240 } } }}
			>
				{items.map((item) => (
					<MenuItem
						key={item.label}
						disabled={item.disabled}
						onClick={() => {
							setAnchor(null);
							item.onSelect();
						}}
					>
						<ListItemIcon>
							<FuseSvgIcon size={18}>{item.icon}</FuseSvgIcon>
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
