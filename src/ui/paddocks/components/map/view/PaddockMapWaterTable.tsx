import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { salinityLabel, waterTableChange, waterTableLabel } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import { useCan } from '@/features/access/useCan';
import { useOriginState } from '@/hooks/useBackUrl';
import { paddockProfilePath } from '@/ui/ximon/ximonRoutes';
import WaterTableDialog from '../../water-table/WaterTableDialog';
import MapPanelAction from './MapPanelAction';
import MapPanelFact from './MapPanelFact';

/** «Napa» in the paddock's sheet: its last depth and its last salinity, with «Registrar» and «Ver historial». */
export default function PaddockMapWaterTable({ paddock }: { paddock: PaddockOccupancy }) {
	const canWrite = useCan()(Permission.HERD_BATCHES_WRITE);
	const navigate = useNavigate();
	const origin = useOriginState();
	const [recording, setRecording] = useState(false);
	const { waterTable: last, waterTableSalinity: salinity } = paddock;
	const lines = [
		last && [`Medida el ${formatDate(last.measuredOn)}`, waterTableChange(last)].filter(Boolean).join('. '),
		salinity && salinityLabel(salinity)
	].filter(Boolean);

	return (
		<>
			<MapPanelFact
				icon="lucide:ruler"
				label="Napa"
				value={last ? waterTableLabel(last) : 'Profundidad sin medir'}
				detail={
					lines.length > 0
						? lines.map((line) => (
								<Box
									key={line}
									component="span"
									sx={{ display: 'block' }}
								>
									{line}
								</Box>
							))
						: undefined
				}
				action={
					canWrite && (
						<MapPanelAction
							label="Registrar napa"
							// Always in words: a pencil would read as correcting the last one.
							text="Registrar"
							onClick={() => setRecording(true)}
						/>
					)
				}
			/>
			{lines.length > 0 && (
				<Box sx={{ pl: 7.5, mt: -0.5, mb: 0.5 }}>
					<Button
						variant="outlined"
						color="inherit"
						size="small"
						onClick={() => navigate(`${paddockProfilePath(paddock.id)}?tab=land`, { state: origin })}
						sx={{ borderColor: 'divider', borderRadius: '6px', textTransform: 'none', fontWeight: 500 }}
					>
						Ver historial
					</Button>
				</Box>
			)}
			{recording && (
				<WaterTableDialog
					paddock={paddock}
					reading={null}
					onClose={() => setRecording(false)}
				/>
			)}
		</>
	);
}
