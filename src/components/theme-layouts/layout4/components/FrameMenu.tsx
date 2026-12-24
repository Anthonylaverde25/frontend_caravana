import type { ReactNode } from 'react';
import Menu, { type MenuProps } from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { Link } from 'react-router';

export interface FrameMenuOption {
	id: string;
	label: ReactNode;
	selected?: boolean;
	/** A screen to open. Without it, `onSelect` does the work. */
	to?: string;
	onSelect?: () => void;
}

interface FrameMenuProps {
	id: string;
	anchorEl: MenuProps['anchorEl'];
	onClose: () => void;
	options: FrameMenuOption[];
	labelledBy: string;
	minWidth?: number;
}

/** The list that hangs from a button of the frame: companies, modules, tabs of a screen or «Más». */
export default function FrameMenu({ id, anchorEl, onClose, options, labelledBy, minWidth = 220 }: FrameMenuProps) {
	return (
		<Menu
			id={id}
			anchorEl={anchorEl}
			open={Boolean(anchorEl)}
			onClose={onClose}
			slotProps={{
				list: { 'aria-labelledby': labelledBy, sx: { p: 0.75 } },
				paper: {
					elevation: 0,
					sx: {
						mt: 0.5,
						minWidth,
						borderRadius: '10px',
						border: 1,
						borderColor: 'divider',
						boxShadow: '0 8px 24px rgba(17, 24, 39, 0.10)'
					}
				}
			}}
		>
			{options.map(({ id: optionId, label, selected = false, to, onSelect }) => (
				<MenuItem
					key={optionId}
					selected={selected}
					onClick={() => {
						onSelect?.();
						onClose();
					}}
					{...(to && { component: Link, to })}
					sx={{
						minHeight: 36,
						px: 1.25,
						py: 0.5,
						borderRadius: '6px',
						fontSize: 'data',
						color: 'text.primary',
						fontWeight: selected ? 600 : 400,
						'&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'action.hover' }
					}}
				>
					{label}
				</MenuItem>
			))}
		</Menu>
	);
}
