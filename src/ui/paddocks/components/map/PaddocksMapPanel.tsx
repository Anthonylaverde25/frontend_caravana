import { lazy, type ReactNode, Suspense } from 'react';
import { Box, Skeleton } from '@mui/material';

// Lazy: MapLibre, Terra Draw and turf are only downloaded when someone opens the map.
const PaddocksMapWorkspace = lazy(() => import('./PaddocksMapWorkspace'));

interface PaddocksMapPanelProps {
	/** «Lista | Mapa» of the screen, placed with the map's own controls. */
	layoutToggle: ReactNode;
	/** Before the title, when the map is the whole page. */
	leading?: ReactNode;
	/** '100%' fills the page; a tab that keeps its own header gives a height. */
	height?: string;
}

/** Map mode of the Paddocks screen: one row of controls, the satellite photo and the chosen paddock beside it. */
export default function PaddocksMapPanel({ layoutToggle, leading, height = '100%' }: PaddocksMapPanelProps) {
	// The page does not scroll: a minimum there would leave the buttons of the sheet below the window.
	const minHeight = height === '100%' ? 0 : 420;

	return (
		<Box sx={{ height, minHeight, display: 'flex', flexDirection: 'column' }}>
			<Suspense
				fallback={
					<Skeleton
						variant="rectangular"
						sx={{ flex: 1 }}
					/>
				}
			>
				<PaddocksMapWorkspace
					layoutToggle={layoutToggle}
					leading={leading}
				/>
			</Suspense>
		</Box>
	);
}
