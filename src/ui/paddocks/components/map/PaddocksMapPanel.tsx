import { lazy, Suspense } from 'react';
import { Box, Skeleton } from '@mui/material';
import { MAP_HEIGHT } from './mapCardSx';

// Lazy: MapLibre, Terra Draw and turf are only downloaded when someone opens the map.
const PaddocksMapWorkspace = lazy(() => import('./PaddocksMapWorkspace'));

/** Map mode of the Paddocks screen: the satellite photo with each paddock's outline. */
export default function PaddocksMapPanel() {
	return (
		<Box sx={{ p: { xs: 1.5, md: 2 } }}>
			<Suspense
				fallback={
					<Skeleton
						variant="rounded"
						height={MAP_HEIGHT}
						sx={{ borderRadius: '8px' }}
					/>
				}
			>
				<PaddocksMapWorkspace />
			</Suspense>
		</Box>
	);
}
