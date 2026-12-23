import { Box } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useMalesAtRisk } from '@/features/male-exposure/useMalesAtRisk';
import ServiceIncidentCard from '@/ui/gestation/components/service-incidents/ServiceIncidentCard';
import MalesAtRiskNotice from '@/ui/herd/components/males-at-risk/MalesAtRiskNotice';

interface PaddockNoveltiesProps {
	paddock: PaddockOccupancy;
	batchesById: Map<number, Batch>;
	canMove: boolean;
}

/** The alerts of the paddock, one line each; nothing at all when there is none. */
export default function PaddockNovelties({ paddock, batchesById, canMove }: PaddockNoveltiesProps) {
	const { data: males = [] } = useMalesAtRisk({ paddockId: paddock.id });

	if (paddock.openIncidents.length === 0 && males.length === 0) return null;

	return (
		<Box sx={{ '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
			{paddock.openIncidents.map((incident) => (
				<Box
					key={incident.id}
					sx={{ px: { xs: 2.5, md: 3.5 }, py: 1.5 }}
				>
					<ServiceIncidentCard
						incident={incident}
						readOnly={!canMove}
					/>
				</Box>
			))}

			{males.length > 0 && (
				<Box sx={{ px: { md: 0.5 }, pb: 2 }}>
					<MalesAtRiskNotice
						paddockId={paddock.id}
						batchOf={(id) => batchesById.get(id)}
					/>
				</Box>
			)}
		</Box>
	);
}
