import { ReactNode, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Box, Paper, Stack, Typography } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { useBatches } from '@/features/batches/hooks/useBatches';
import HomeViewHeader from '@/ui/home/components/HomeViewHeader';
import HomeViewSwitcher from '@/ui/home/components/HomeViewSwitcher';
import HerdKpiStrip from '@/ui/herd/components/list/HerdKpiStrip';
import PaddockOccupancyView from '../components/occupancy/PaddockOccupancyView';
import PaddocksHeaderKpis from '../components/occupancy/PaddocksHeaderKpis';
import PaddocksLayoutToggle, { PaddocksLayout } from '../components/map/PaddocksLayoutToggle';
import PaddocksMapPanel from '../components/map/PaddocksMapPanel';
import { MAP_HEIGHT } from '../components/map/mapCardSx';

interface PaddocksViewProps {
	subHeader?: ReactNode;
	/** Renders the shared HomeViewHeader with inline KPIs instead of ViewLayout's header (used by /paddocks). */
	homeMode?: boolean;
}

const SUBTITLE = 'Qué lotes hay en cada potrero, desde cuándo, y cuánto descansan los vacíos.';

/** URL param that keeps the chosen layout on reload and when sharing the link. */
const LAYOUT_PARAM = 'layout';

/** Paddocks workspace: standalone /paddocks route under HomeViewHeader, or "Potreros" tab inside /herd. */
export default function PaddocksView({ subHeader, homeMode = false }: PaddocksViewProps) {
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const stocked = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b && b.provider_id == null && b.head_count > 0) : []),
		[batchData]
	);

	const [searchParams, setSearchParams] = useSearchParams();
	const layout: PaddocksLayout = searchParams.get(LAYOUT_PARAM) === 'map' ? 'map' : 'list';
	const changeLayout = useCallback(
		(next: PaddocksLayout) => {
			const params = new URLSearchParams(searchParams);

			if (next === 'map') params.set(LAYOUT_PARAM, 'map');
			else params.delete(LAYOUT_PARAM);

			setSearchParams(params, { replace: true });
		},
		[searchParams, setSearchParams]
	);
	const layoutToggle = (
		<PaddocksLayoutToggle
			value={layout}
			onChange={changeLayout}
		/>
	);

	const occupancyCard = (
		<Paper
			elevation={0}
			sx={{
				position: 'relative',
				borderRadius: '8px',
				border: 1,
				borderColor: 'divider',
				overflow: 'visible',
				bgcolor: 'background.default'
			}}
		>
			{layout === 'map' ? (
				<PaddocksMapPanel
					layoutToggle={layoutToggle}
					height={MAP_HEIGHT}
				/>
			) : (
				<PaddockOccupancyView homeMode={homeMode} />
			)}
		</Paper>
	);

	// The map takes the whole page: one row of controls and the field.
	if (homeMode && layout === 'map') {
		return (
			<ViewLayout
				showHeader={false}
				scroll="content"
				className="p-0 sm:p-0"
			>
				<PaddocksMapPanel
					layoutToggle={layoutToggle}
					leading={<HomeViewSwitcher />}
				/>
			</ViewLayout>
		);
	}

	if (homeMode) {
		return (
			<ViewLayout
				showHeader={false}
				className="p-0 sm:p-0"
			>
				<HomeViewHeader actions={<PaddocksHeaderKpis batches={stocked} />} />
				<Box
					component="main"
					sx={{ p: { xs: 2, sm: 3 } }}
				>
					<Box
						sx={{
							mb: 2,
							display: 'flex',
							alignItems: 'flex-end',
							justifyContent: 'space-between',
							gap: 2
						}}
					>
						<Box>
							<Typography
								variant="h6"
								sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: '1.05rem' }}
							>
								Potreros
							</Typography>
							<Typography
								variant="caption"
								color="text.secondary"
							>
								{SUBTITLE}
							</Typography>
						</Box>
						{layoutToggle}
					</Box>
					{occupancyCard}
				</Box>
			</ViewLayout>
		);
	}

	return (
		<ViewLayout
			title="Potreros"
			subtitle={SUBTITLE}
			subHeader={subHeader}
		>
			<Stack spacing={2}>
				<HerdKpiStrip batches={stocked} />
				{layout === 'list' && <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>{layoutToggle}</Box>}
				{occupancyCard}
			</Stack>
		</ViewLayout>
	);
}
