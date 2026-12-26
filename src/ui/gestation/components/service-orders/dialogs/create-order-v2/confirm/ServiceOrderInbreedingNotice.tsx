import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, CircularProgress, Stack, Typography } from '@mui/material';
import { useCompany } from '@/contexts/CompanyContext';
import type { LotFemales, SelectedBatchState, ServiceMethodType } from '@/core/service-orders/domain/entities/OrderSheet';
import { buildBatchSimulationPlans, formatRiskSeverityLabel } from '@/core/service-orders/domain/rules/orderMatings';
import { useSemenSires } from '@/features/semen/hooks/useSemen';
import { useSemenOptions } from '@/features/semen/hooks/useSemenOptions';
import { fetchOrderRiskyMatings } from '../inbreedingRisk';
import type { OrderSheetDetails } from '../useOrderSheetDetails';

const SHOWN = 5;

interface ServiceOrderInbreedingNoticeProps {
	type: ServiceMethodType;
	lots: SelectedBatchState[];
	details: OrderSheetDetails;
	femalesByBatch: Map<number, LotFemales>;
}

/**
 * The risky crosses of the order, evaluated on the backend G1 engine before confirming.
 * Covers both traditional paddock bulls and AI doses from own bulls (`semen_sire.caravan_id != null`).
 */
export const ServiceOrderInbreedingNotice: React.FC<ServiceOrderInbreedingNoticeProps> = ({
	type,
	lots,
	details,
	femalesByBatch,
}) => {
	const { activeCompanyId } = useCompany();
	const isAi = type === 'AI';
	const { byId: semenByItemId } = useSemenOptions();
	const { data: semenSires = [] } = useSemenSires(true);

	const ownBullCaravanByItemId = useMemo(() => {
		const map = new Map<number, number>();
		if (!isAi) return map;

		const caravanIdBySireId = new Map<number, number>();
		semenSires.forEach((sire) => {
			if (sire.caravan?.id != null) {
				caravanIdBySireId.set(sire.id, sire.caravan.id);
			}
		});

		semenByItemId.forEach((opt, itemId) => {
			const caravanId = caravanIdBySireId.get(opt.row.sire.id);
			if (caravanId != null) {
				map.set(itemId, caravanId);
			}
		});

		return map;
	}, [isAi, semenByItemId, semenSires]);

	const plans = useMemo(
		() => buildBatchSimulationPlans(type, lots, details, femalesByBatch, ownBullCaravanByItemId),
		[type, lots, details, femalesByBatch, ownBullCaravanByItemId]
	);

	const { data: risky = [], isLoading } = useQuery({
		queryKey: ['genetics', 'service-order-inbreeding', activeCompanyId, plans],
		queryFn: () => fetchOrderRiskyMatings(plans),
		enabled: Boolean(activeCompanyId) && plans.length > 0,
		staleTime: 1000 * 60 * 2,
	});

	if (plans.length === 0) return null;

	if (isLoading) {
		return (
			<Alert severity="info" icon={<CircularProgress size={16} />} sx={{ borderRadius: '6px', fontSize: 'support', py: 0.5 }}>
				Evaluando riesgo de consanguinidad en el motor genético...
			</Alert>
		);
	}

	if (risky.length === 0) return null;

	return (
		<Alert severity="warning" sx={{ borderRadius: '6px', fontSize: 'support', py: 0.5 }}>
			<Typography variant="body2" sx={{ fontSize: 'support', fontWeight: 600 }}>
				{risky.length === 1
					? '1 vientre con riesgo de consanguinidad'
					: `${risky.length} vientres con riesgo de consanguinidad`}
			</Typography>
			<Stack sx={{ my: 0.5 }}>
				{risky.slice(0, SHOWN).map((mating) => (
					<span key={`${mating.batchName}-${mating.femaleId}-${mating.bullId}`}>
						{mating.femaleTag} × {mating.bullTag} · Fx {mating.fx}% ({formatRiskSeverityLabel(mating.risk)}) · {mating.batchName}
					</span>
				))}
				{risky.length > SHOWN && <span>y {risky.length - SHOWN} más.</span>}
			</Stack>
			{isAi
				? 'Se puede confirmar igual. Para evitarlo, volvé y asigná otra dosis o dejá esos vientres afuera.'
				: 'Se puede confirmar igual. Para evitarlo, volvé y cambiá el toro o dejá esos vientres afuera con Parcial.'}
		</Alert>
	);
};

export default ServiceOrderInbreedingNotice;
