import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ThreadState } from '@/features/assistant/conversationStore';
import TabStatusIndicator from './TabStatusIndicator';
import { tabStatusOf } from './tabStatus';

interface TabsOverflowMenuProps {
	hiddenTabs: ThreadState[];
	onSelect: (id: string) => void;
}

/** "N más": the open tabs that do not fit, each with its status, so none is lost off-screen. */
export function TabsOverflowMenu({ hiddenTabs, onSelect }: TabsOverflowMenuProps) {
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const needsAttention = hiddenTabs.some((tab) => tabStatusOf(tab) !== null);

	return (
		<>
			<Button
				size="small"
				variant="text"
				aria-haspopup="menu"
				aria-expanded={Boolean(anchorEl)}
				onClick={(event) => setAnchorEl(event.currentTarget)}
				endIcon={<FuseSvgIcon size={14}>heroicons-outline:chevron-down</FuseSvgIcon>}
				sx={{
					height: 30,
					px: 1,
					minWidth: 0,
					borderRadius: '6px',
					textTransform: 'none',
					fontSize: 'support',
					fontWeight: 600,
					whiteSpace: 'nowrap',
					color: 'text.secondary',
					'& .MuiButton-endIcon': { ml: 0.25 },
					'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
				}}
			>
				{needsAttention && (
					<Box
						component="span"
						sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', mr: 0.75 }}
					/>
				)}
				{hiddenTabs.length} más
			</Button>
			<Menu
				anchorEl={anchorEl}
				open={Boolean(anchorEl)}
				onClose={() => setAnchorEl(null)}
				slotProps={{
					paper: { sx: { mt: 0.5, minWidth: 240, maxWidth: 320, borderRadius: '8px', boxShadow: 3 } }
				}}
			>
				{hiddenTabs.map((tab) => (
					<MenuItem
						key={tab.id}
						onClick={() => {
							setAnchorEl(null);
							onSelect(tab.id);
						}}
						sx={{ gap: 1, py: 1, fontSize: 'support' }}
					>
						<Box sx={{ width: 12, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
							<TabStatusIndicator tab={tab} />
						</Box>
						<Typography
							noWrap
							sx={{ fontSize: 'support' }}
						>
							{tab.title}
						</Typography>
					</MenuItem>
				))}
			</Menu>
		</>
	);
}

export default TabsOverflowMenu;
