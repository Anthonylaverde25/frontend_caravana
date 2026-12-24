import type { ReactNode } from 'react';
import { Box } from '@mui/material';

/** What one came to see, on two thirds, and what explains it beside; one under the other when there is no room. */
export default function ProfileSplit({ main, side }: { main: ReactNode; side: ReactNode }) {
	return (
		<Box
			sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 1fr)' } }}
		>
			<Box sx={{ minWidth: 0 }}>{main}</Box>
			<Box
				sx={{
					minWidth: 0,
					borderColor: 'divider',
					borderStyle: 'solid',
					borderWidth: { xs: '1px 0 0', lg: '0 0 0 1px' },
					'& > * + *': { borderTop: 1, borderColor: 'divider' }
				}}
			>
				{side}
			</Box>
		</Box>
	);
}
