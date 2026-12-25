import { useState } from 'react';
import { Box, Button } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { waterLabel, waterSince, waterTendencyLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { useCan } from '@/features/access/useCan';
import { WATER_COLOR } from '../../waterlogging/waterColor';
import WaterloggingDialogs, { type WaterloggingRequest } from '../../waterlogging/WaterloggingDialogs';
import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';

/** «Anegamiento» in the paddock's sheet: the water it has today, or what its history and its land say. */
export default function PaddockMapWater({ paddock }: { paddock: PaddockOccupancy }) {
	const canWrite = useCan()(Permission.HERD_BATCHES_WRITE);
	const [request, setRequest] = useState<WaterloggingRequest | null>(null);
	const water = paddock.waterlogging;
	// Its hectares are already at the top of the sheet.
	const detail = [water && waterSince(water), waterTendencyLabel(paddock)].filter(Boolean).join('. ');

	return (
		<>
			<DrawerFact
				icon="lucide:droplets"
				color={water ? WATER_COLOR : undefined}
				label="Anegamiento"
				value={water ? waterLabel(water) : 'Sin agua'}
				detail={detail || undefined}
				action={
					canWrite && (
						<DrawerAction
							label={water ? 'Corregir anegamiento' : 'Marcar anegado'}
							text={water ? undefined : 'Marcar'}
							onClick={() =>
								setRequest(water ? { paddock, step: 'correct', water } : { paddock, step: 'mark' })
							}
						/>
					)
				}
			/>
			{water && canWrite && (
				<Box sx={{ pl: 7.5, mt: -0.5, mb: 0.5 }}>
					<Button
						variant="outlined"
						color="inherit"
						size="small"
						onClick={() => setRequest({ paddock, step: 'gone', water })}
						sx={{ borderColor: 'divider', borderRadius: '6px', textTransform: 'none', fontWeight: 500 }}
					>
						Ya no tiene agua
					</Button>
				</Box>
			)}
			<WaterloggingDialogs
				request={request}
				onClose={() => setRequest(null)}
			/>
		</>
	);
}
