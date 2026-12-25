import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import ListingLayoutToggle from './ListingLayoutToggle';

/** The tabs of a screen with the switch of its listing at the right end; on a phone it goes over them. */
export default function ListingTabsBar({ tabs, listLabel }: { tabs: ReactNode; listLabel: string }) {
	return (
		<Box
			sx={{
				display: 'flex',
				flexDirection: { xs: 'column-reverse', md: 'row' },
				alignItems: { xs: 'stretch', md: 'center' },
				gap: { xs: 0.5, md: 2 }
			}}
		>
			<Box sx={{ flex: { md: '1 1 0' }, minWidth: 0 }}>{tabs}</Box>
			<Box sx={{ flexShrink: 0 }}>
				<ListingLayoutToggle listLabel={listLabel} />
			</Box>
		</Box>
	);
}
