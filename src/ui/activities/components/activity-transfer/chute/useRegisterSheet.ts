import { useEffect, useState } from 'react';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';
import { localToday } from '@/ui/exit-orders/components/exitOrderFormat';
import type { TransferAnimalRow } from '../activityTransfer';
import type { ChuteRowProps } from '../ActivityTransferAnimalRow';
import { currentKey } from '../targetCategory';
import { targetPairOf } from '../transferGroups';
import type { RegisterExtras } from '../useActivityTransferSubmit';
import type { useTransferAssignments } from '../useTransferAssignments';
import type { useTransferTargets } from '../useTransferTargets';
import type { TransferFacts } from './ActivityTransferFactsCard';
import { toChuteFields } from './chuteFields';
import { useChuteFieldData } from './useChuteFieldData';

interface Args {
	registering: boolean;
	rows: TransferAnimalRow[];
	open: boolean;
	sourceId: number | undefined;
	targets: ReturnType<typeof useTransferTargets>;
	destination: ReturnType<typeof useTransferAssignments>;
}

const freshFacts = (): TransferFacts => ({
	movementDate: localToday(),
	employeeId: null,
	responsable: '',
	observations: ''
});

/**
 * What the transfer sheet adds when it registers a movement that already happened: the facts
 * (day, who, notes), the chute data of each row with its warnings and refusals, and the decisions
 * of the grid wired so that changing a refused row clears what the server said about it.
 */
export function useRegisterSheet({ registering, rows, open, sourceId, targets, destination }: Args) {
	const chute = useChuteFieldData(rows, open, sourceId);
	const { data: employees = [] } = useEmployeeOptions(open && registering);
	const [facts, setFacts] = useState<TransferFacts>(freshFacts);

	useEffect(() => {
		if (open) setFacts(freshFacts());
	}, [open, sourceId]);

	/** A new category or batch answers the refusal of that row. */
	const wiredTargets: typeof targets = {
		...targets,
		setTarget: (caravanId, key) => {
			chute.clearError(caravanId);
			targets.setTarget(caravanId, key);
		}
	};
	const wiredDestination: typeof destination = {
		...destination,
		assign: (caravanIds, ref) => {
			caravanIds.forEach(chute.clearError);
			destination.assign(caravanIds, ref);
		}
	};

	const chuteOf = (row: TransferAnimalRow): ChuteRowProps => {
		const target = targets.targets[row.id];
		const pair = target && target !== currentKey(row) ? targetPairOf(row, targets.targets) : null;

		return {
			draft: chute.drafts[row.id],
			onChange: (patch) => chute.update(row.id, patch),
			error: chute.errorOf(row.id),
			warning: chute.warningOf(row, pair, destination.activityCodeOf(destination.assignments[row.id]?.activityId))
		};
	};

	const extras: RegisterExtras = {
		facts,
		fieldsOf: (caravanId) => toChuteFields(chute.drafts[caravanId]),
		onRowErrors: chute.applyServerErrors
	};

	/** "2 pesos, 1 dentición": what the confirmation repeats before writing it. */
	const chuteSummary = (() => {
		const fields = destination.moving.map((row) => toChuteFields(chute.drafts[row.id]));
		const count = (key: 'current_weight' | 'teeth' | 'observations') => fields.filter((f) => f[key] != null).length;
		const [weights, teeth, notes] = [count('current_weight'), count('teeth'), count('observations')];
		const parts = [
			weights && `${weights} ${weights === 1 ? 'peso' : 'pesos'}`,
			teeth && `${teeth} ${teeth === 1 ? 'dentición' : 'denticiones'}`,
			notes && `${notes} ${notes === 1 ? 'observación' : 'observaciones'}`
		].filter(Boolean);

		return parts.length > 0 ? parts.join(', ') : null;
	})();

	return {
		facts,
		confirmSummary: {
			movementDate: facts.movementDate,
			isToday: facts.movementDate === localToday(),
			responsable:
				(facts.employeeId != null ? employees.find((emp) => emp.id === facts.employeeId)?.name : null) ??
				(facts.responsable.trim() || null),
			chuteSummary
		},
		today: localToday(),
		changeFacts: (patch: Partial<TransferFacts>) => setFacts((prev) => ({ ...prev, ...patch })),
		invalidRow: chute.invalidOf(destination.moving),
		extras,
		targets: registering ? wiredTargets : targets,
		destination: registering ? wiredDestination : destination,
		chuteOf: registering ? chuteOf : undefined
	};
}
