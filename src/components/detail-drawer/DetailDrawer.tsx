import type { ReactNode } from 'react';
import { Box, Drawer } from '@mui/material';

interface DetailDrawerProps {
	open: boolean;
	label: string;
	hero: ReactNode;
	tabs: ReactNode;
	/** The buttons under the sheet; they stay in sight while the rest scrolls. */
	actions: ReactNode;
	onClose: () => void;
	children: ReactNode;
}

/** The sheet of one record over its list: tinted header, tabs and fixed actions, like the paddock's. */
export default function DetailDrawer({ open, label, hero, tabs, actions, onClose, children }: DetailDrawerProps) {
	return (
		<Drawer
			anchor="right"
			open={open}
			onClose={onClose}
			PaperProps={{
				role: 'dialog',
				'aria-label': label,
				sx: {
					width: { xs: '100%', sm: 480 },
					borderRadius: 0,
					border: 'none',
					boxShadow: (theme) => theme.shadows[10],
					bgcolor: 'background.paper'
				}
			}}
		>
			{/* On a phone the header alone would fill the sheet: everything above the buttons scrolls. */}
			<Box
				sx={{
					display: 'flex',
					flexDirection: 'column',
					flex: 1,
					minHeight: 0,
					overflowY: { xs: 'auto', md: 'hidden' },
					'& > *': { flexShrink: 0 }
				}}
			>
				{hero}
				<Box sx={{ pt: 0.5 }}>{tabs}</Box>
				<Box sx={{ flex: { xs: 'none', md: '1 1 0' }, minHeight: 0, overflowY: { md: 'auto' }, px: 3, py: 2 }}>
					{children}
				</Box>
			</Box>
			{actions}
		</Drawer>
	);
}
