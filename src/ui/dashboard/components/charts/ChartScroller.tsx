import type { ReactNode } from 'react';
import { Box } from '@mui/material';

/**
 * The charts are drawn for some 800px and shrink with their card: on a phone their text would be
 * 5px tall. There they keep a readable size and slide sideways inside the card.
 */
export default function ChartScroller({ children }: { children: ReactNode }) {
	return (
		<Box
			sx={{
				width: '100%',
				overflowX: { xs: 'auto', sm: 'visible' },
				'& > svg': { minWidth: { xs: 600, sm: 0 } }
			}}
		>
			{children}
		</Box>
	);
}
