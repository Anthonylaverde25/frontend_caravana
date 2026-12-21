import { useState, type ReactNode } from 'react';
import { useBullsRetiredForHealth, type BullRetiredForHealth } from '@/features/gestation/hooks/useServiceOrderIssuance';
import HealthRetirementConfirmDialog from './HealthRetirementConfirmDialog';

export interface HealthRetirementGate {
	/** Why the bull left his last order, when it was for health and nothing cleared him since. */
	retiredFor: (bullId: number | undefined) => BullRetiredForHealth | undefined;
	/** Picks the bull right away, or after the user says he can serve again. */
	guard: (bullId: number | undefined, pick: () => void) => void;
	/** The question, mounted once by the screen. */
	dialog: ReactNode;
}

/**
 * A bull that left a service for health (lameness, an injury) is not hidden, but picking him asks
 * first whether he is fit to serve again. The answer counts for this window only; once he serves
 * again, or a vet evaluates him, the question goes away.
 */
export function useHealthRetirementGate(): HealthRetirementGate {
	const { data: retired } = useBullsRetiredForHealth();
	const [asking, setAsking] = useState<{ bull: BullRetiredForHealth; pick: () => void } | null>(null);
	const [cleared, setCleared] = useState<Set<number>>(new Set());

	const retiredFor = (bullId: number | undefined) => (bullId === undefined ? undefined : retired?.get(bullId));

	const guard = (bullId: number | undefined, pick: () => void) => {
		const bull = retiredFor(bullId);
		if (!bull || cleared.has(bull.caravan_id)) {
			pick();
			return;
		}
		setAsking({ bull, pick });
	};

	const dialog = (
		<HealthRetirementConfirmDialog
			bull={asking?.bull ?? null}
			onCancel={() => setAsking(null)}
			onConfirm={() => {
				if (!asking) return;
				setCleared((prev) => new Set(prev).add(asking.bull.caravan_id));
				asking.pick();
				setAsking(null);
			}}
		/>
	);

	return { retiredFor, guard, dialog };
}
