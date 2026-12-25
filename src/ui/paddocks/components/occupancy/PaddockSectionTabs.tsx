import { Box } from '@mui/material';
import DrawerTabs from '@/components/detail-drawer/DrawerTabs';

export type PaddockSection = 'batches' | 'movements';

interface PaddockSectionTabsProps {
	value: PaddockSection;
	batchCount: number;
	onChange: (section: PaddockSection) => void;
}

/** What the detail shows below the figures: the batches inside, or the recent entries and exits. */
export default function PaddockSectionTabs({ value, batchCount, onChange }: PaddockSectionTabsProps) {
	return (
		<Box sx={{ my: 1.5 }}>
			<DrawerTabs
				value={value}
				label="Detalle del potrero"
				tabs={[
					{ key: 'batches', label: `Lotes (${batchCount})` },
					{ key: 'movements', label: 'Movimientos recientes' }
				]}
				onChange={onChange}
			/>
		</Box>
	);
}
