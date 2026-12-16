import { ReactNode, useMemo } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { useBatches } from '@/features/batches/hooks/useBatches';
import HomeViewHeader from '@/ui/home/components/HomeViewHeader';
import HerdKpiStrip from '@/ui/herd/components/list/HerdKpiStrip';
import PaddockOccupancyView from '../components/occupancy/PaddockOccupancyView';
import PaddocksHeaderKpis from '../components/occupancy/PaddocksHeaderKpis';

interface PaddocksViewProps {
	subHeader?: ReactNode;
	/** Renders the shared HomeViewHeader with inline KPIs instead of ViewLayout's header (used by /paddocks). */
	homeMode?: boolean;
}

const SUBTITLE = 'Qué lotes hay en cada potrero, desde cuándo, y cuánto descansan los vacíos.';

/** Paddocks workspace: standalone /paddocks route under HomeViewHeader, or "Potreros" tab inside /herd. */
export default function PaddocksView({ subHeader, homeMode = false }: PaddocksViewProps) {
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const stocked = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b && b.provider_id == null && b.head_count > 0) : []),
		[batchData]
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
			<PaddockOccupancyView homeMode={homeMode} />
		</Paper>
	);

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
					<Box sx={{ mb: 2 }}>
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
				{occupancyCard}
			</Stack>
		</ViewLayout>
	);
}
