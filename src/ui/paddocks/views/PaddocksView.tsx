import { ReactNode } from 'react';
import { Paper } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import PaddockOccupancyView from '../components/occupancy/PaddockOccupancyView';

interface PaddocksViewProps {
	subHeader?: ReactNode;
}

/** "Potreros" tab of /herd: where every batch is today, and moving or rotating from there. */
export default function PaddocksView({ subHeader }: PaddocksViewProps) {
	return (
		<ViewLayout title="Potreros" subtitle="Qué lotes hay en cada potrero, desde cuándo, y cuánto descansan los vacíos." subHeader={subHeader}>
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
		</ViewLayout>
	);
}
