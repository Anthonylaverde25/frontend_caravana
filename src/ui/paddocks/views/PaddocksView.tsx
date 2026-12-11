import { ReactNode, useMemo } from 'react';
import { Paper, Stack } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { useBatches } from '@/features/batches/hooks/useBatches';
import HerdKpiStrip from '@/ui/herd/components/list/HerdKpiStrip';
import PaddockOccupancyView from '../components/occupancy/PaddockOccupancyView';

interface PaddocksViewProps {
	subHeader?: ReactNode;
}

/** "Potreros" tab of /herd: unified herd KPI strip on top, paddocks sidebar + detail below. */
export default function PaddocksView({ subHeader }: PaddocksViewProps) {
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const stocked = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b && b.provider_id == null && b.head_count > 0) : []),
		[batchData]
	);

	return (
		<ViewLayout
			title="Potreros"
			subtitle="Qué lotes hay en cada potrero, desde cuándo, y cuánto descansan los vacíos."
			subHeader={subHeader}
		>
			<Stack spacing={2}>
				<HerdKpiStrip batches={stocked} />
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
					<PaddockOccupancyView />
				</Paper>
			</Stack>
		</ViewLayout>
	);
}
