import { useEffect, useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { SelectedBatchState } from '@/core/service-orders/domain/entities/OrderSheet';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { OrderSheetDetails } from '../useOrderSheetDetails';
import type { LotPlaces } from '../useLotPlaces';
import LotPlaceBlock from './LotPlaceBlock';
import LotTabs from './LotTabs';

interface LotPlacePanelProps {
	lots: SelectedBatchState[];
	batches: Batch[];
	details: OrderSheetDetails;
	planned: boolean;
	places: LotPlaces;
}

/** «5. Lugar del servicio»: where each batch's bulls go out, one tab per batch (Potreros H2). */
export default function LotPlacePanel({ lots, batches, details, planned, places }: LotPlacePanelProps) {
	const [active, setActive] = useState<number | null>(lots[0]?.batchId ?? null);

	useEffect(() => {
		if (!lots.some((lot) => lot.batchId === active)) setActive(lots[0]?.batchId ?? null);
	}, [lots, active]);

	if (lots.length === 0) return null;

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>5. Lugar del servicio</Typography>
			<Typography
				variant="caption"
				component="p"
				sx={{ color: 'text.secondary', mt: 0.5, mb: 1 }}
			>
				{planned
					? 'Dónde se planifica el servicio de cada lote. Quién más está ahí se revisa cuando la orden se inicie.'
					: 'Dónde salen los toros de cada lote. Al iniciar te preguntamos por los otros animales de ese lugar.'}
			</Typography>
			{lots.length > 1 && (
				<LotTabs
					lots={lots}
					value={active ?? lots[0].batchId}
					onChange={setActive}
				/>
			)}
			<Box sx={{ pt: 2 }}>
				{lots.map((lot) => (
					<LotPlaceBlock
						key={lot.batchId}
						batch={batches.find((b) => b.id === lot.batchId)}
						batchId={lot.batchId}
						startDate={details.startDate}
						endDate={details.endDate}
						maleIds={details.bullsByBatch[lot.batchId] ?? []}
						planned={planned}
						visible={lot.batchId === (active ?? lots[0].batchId)}
						places={places}
						named={lots.length > 1}
					/>
				))}
			</Box>
		</Paper>
	);
}
