import { useEffect, useMemo, useState } from 'react';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { outOfServiceReason, type OutOfServiceReason } from '@/core/caravans/domain/rules/outOfServiceReason';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { StartBatchServicePayload } from '@/features/batches/hooks/useStartBatchService';

const isFemale = (c: Caravan) => c.sex === 'H' || (c.sex as string) === 'F' || (c.sex as string) === 'HEMBRA';
const isMale = (c: Caravan) => c.sex === 'M' || (c.sex as string) === 'MACHO';
const isoDay = (date: Date) => date.toISOString().split('T')[0];
const inDays = (days: number) => {
	const date = new Date();
	date.setDate(date.getDate() + days);
	return isoDay(date);
};

/** A batch of the paddock with its females, and why it cannot enter the service, if it cannot. */
export interface PaddockServiceGroup {
	batchId: number;
	name: string;
	/** Empty females of a breeding category: the ones the bulls serve. */
	empty: Caravan[];
	/** Already pregnant: they share the paddock but stay out of the order. */
	pregnant: Caravan[];
	/** The rest of the batch (calves, males): they take no part in the service, each with why. */
	others: { animal: Caravan; reason: OutOfServiceReason }[];
	/** Why the batch cannot be served (its activity, an order not closed yet); null when it can. */
	blockedBy: string | null;
}

/** Why a batch cannot enter a service, as the backend's ServiceStartPolicy says it. */
const blockedBy = (batch: Batch | undefined): string | null => {
	if (!batch) return 'No se encontró el lote.';

	if (!batch.canEnterService()) {
		return `Es de ${batch.activity_name ?? 'otra actividad'}: sólo entran lotes de Cría o de Recría.`;
	}

	if (batch.hasUnclosedServiceOrder()) {
		const code = batch.unclosed_service_order?.code ?? batch.active_service_order?.code;
		return `Tiene la orden ${code ?? 'anterior'} sin cerrar.`;
	}

	return null;
};

/**
 * State of «Soltar toros en el potrero»: the paddock's batches with females, all of those that can
 * be served marked, then the bulls, the dates and the review of the place. One order serves every
 * batch marked (Potreros P17, P20); a natural service exposes every empty female of each.
 */
export function useReleaseBullsWizard(
	open: boolean,
	paddock: PaddockOccupancy | null,
	batches: Batch[],
	allCaravans: Caravan[]
) {
	const [selectedBatchIds, setSelectedBatchIds] = useState<number[]>([]);
	const [selectedMaleIds, setSelectedMaleIds] = useState<number[]>([]);
	const [maleSearch, setMaleSearch] = useState('');
	const [plannedStartDate, setPlannedStartDate] = useState(() => isoDay(new Date()));
	const [plannedEndDate, setPlannedEndDate] = useState(() => inDays(90));
	const [serviceType, setServiceType] = useState<'single' | 'multi' | 'rotation'>('multi');
	const [observations, setObservations] = useState('');

	const groups = useMemo<PaddockServiceGroup[]>(() => {
		if (!paddock) return [];

		return paddock.batches
			.filter((b) => b.females > 0)
			.map((occupant) => {
				const animals = allCaravans.filter((c) => c.batch_id === occupant.id);
				const females = animals.filter((c) => isFemale(c) && isBreedingCandidate(c));

				return {
					batchId: occupant.id,
					name: occupant.name,
					empty: females.filter((c) => !c.active_gestation),
					pregnant: females.filter((c) => !!c.active_gestation),
					others: animals
						.filter((c) => !females.includes(c))
						.flatMap((animal) => {
							const reason = outOfServiceReason(animal);

							return reason ? [{ animal, reason }] : [];
						}),
					blockedBy: blockedBy(batches.find((b) => b.id === occupant.id))
				};
			});
	}, [paddock, batches, allCaravans]);

	const servable = useMemo(() => groups.filter((g) => g.blockedBy === null && g.empty.length > 0), [groups]);
	const servableKey = servable.map((g) => g.batchId).join(',');

	// Every batch that can be served starts marked: the bulls go out to all of them.
	useEffect(() => {
		if (!open) return;

		setSelectedBatchIds(servable.map((g) => g.batchId));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, paddock?.id, servableKey]);

	useEffect(() => {
		if (selectedMaleIds.length === 1) setServiceType('single');
		else if (selectedMaleIds.length > 1 && serviceType === 'single') setServiceType('multi');
	}, [selectedMaleIds.length, serviceType]);

	const served = useMemo(
		() => groups.filter((g) => selectedBatchIds.includes(g.batchId)),
		[groups, selectedBatchIds]
	);
	const exposedCount = served.reduce((sum, g) => sum + g.empty.length, 0);
	const servedIds = useMemo(() => served.map((g) => g.batchId).sort((a, b) => a - b), [served]);
	/** The batch the request goes through: any served one, since all of them are equal in the order. */
	const anchorId = servedIds[0];
	const otherServedIds = useMemo(() => servedIds.slice(1), [servedIds]);
	const servedNames = served.map((g) => g.name).join(', ');
	const availableMales = useMemo(() => allCaravans.filter((c) => isMale(c) && isBreedingCandidate(c)), [allCaravans]);

	const toggleBatch = (batchId: number, on: boolean) =>
		setSelectedBatchIds((prev) => (on ? [...new Set([...prev, batchId])] : prev.filter((id) => id !== batchId)));

	/** The first thing still to load, told in the status and on the click of the primary button. */
	const missing = (): string | null => {
		if (servable.length === 0) return 'Ningún lote del potrero puede entrar a un servicio.';

		if (exposedCount === 0) return 'Marcá al menos un lote con vientres vacíos.';

		if (selectedMaleIds.length === 0) return 'Seleccioná al menos un toro.';

		if (!plannedStartDate) return 'Indicá la fecha de inicio del servicio.';

		return null;
	};

	const payload = (): StartBatchServicePayload => ({
		male_caravan_ids: selectedMaleIds,
		is_controlled_service: false,
		planned_start_date: plannedStartDate,
		planned_end_date: plannedEndDate,
		service_type: serviceType,
		observations,
		...(otherServedIds.length > 0 ? { served_batch_ids: otherServedIds } : {})
	});

	return {
		groups,
		selectedBatchIds,
		toggleBatch,
		servedIds,
		anchorId,
		otherServedIds,
		servedNames,
		exposedCount,
		availableMales,
		selectedMaleIds,
		setSelectedMaleIds,
		maleSearch,
		setMaleSearch,
		plannedStartDate,
		setPlannedStartDate,
		plannedEndDate,
		setPlannedEndDate,
		serviceType,
		setServiceType,
		observations,
		setObservations,
		missing: missing(),
		payload
	};
}

export type ReleaseBullsWizard = ReturnType<typeof useReleaseBullsWizard>;
