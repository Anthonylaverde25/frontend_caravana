import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { formatSalinity, waterTableChange, waterTableLabel } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import { useCan } from '@/features/access/useCan';
import { useOriginState } from '@/hooks/useBackUrl';
import { paddockProfilePath } from '@/ui/ximon/ximonRoutes';
import RecordMeasureDialog, { type WaterTableMeasure } from '../../water-table/RecordMeasureDialog';
import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';

/** The water table in the paddock's sheet: its last depth and its last salinity, each with «Registrar». */
export default function PaddockMapWaterTable({ paddock }: { paddock: PaddockOccupancy }) {
	const canWrite = useCan()(Permission.HERD_BATCHES_WRITE);
	const navigate = useNavigate();
	const origin = useOriginState();
	const [measuring, setMeasuring] = useState<WaterTableMeasure | null>(null);
	const { waterTable: last, waterTableSalinity: salinity } = paddock;

	return (
		<>
			<DrawerFact
				icon="lucide:ruler"
				label="Napa"
				value={last ? waterTableLabel(last) : 'Profundidad sin medir'}
				detail={
					last
						? [`Medida el ${formatDate(last.measuredOn)}`, waterTableChange(last)]
								.filter(Boolean)
								.join('. ')
						: undefined
				}
				action={
					canWrite && (
						<DrawerAction
							label="Registrar napa"
							// Always in words: a pencil would read as correcting the last one.
							text="Registrar"
							onClick={() => setMeasuring('depth')}
						/>
					)
				}
			/>
			<DrawerFact
				icon="lucide:flask-conical"
				label="Salinidad de la napa"
				value={salinity ? formatSalinity(salinity.salinityDsM) : 'Sin medir'}
				detail={salinity ? `${salinity.levelLabel}. Muestra del ${formatDate(salinity.sampledOn)}` : undefined}
				action={
					canWrite && (
						<DrawerAction
							label="Registrar salinidad"
							text="Registrar"
							onClick={() => setMeasuring('salinity')}
						/>
					)
				}
			/>
			{(last || salinity) && (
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
			<RecordMeasureDialog
				paddock={paddock}
				measure={measuring}
				onClose={() => setMeasuring(null)}
			/>
		</>
	);
}
