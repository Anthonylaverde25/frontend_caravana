import { useCallback, useState } from 'react';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';

export type HerdCaravanFormMode = 'create' | 'edit';

export interface HerdCaravanDialogsState {
	viewing: CaravanSummary | null;
	weighing: CaravanSummary | null;
	form: { mode: HerdCaravanFormMode; caravan: CaravanSummary | null; defaultBatchId?: number } | null;
	/** Caravans whose breeding eligibility is being changed (one or many). */
	breeding: { caravans: CaravanSummary[]; onSaved?: () => void } | null;
	/** Animals whose death is being registered (one or many). */
	dying: { caravans: CaravanSummary[]; onDone?: () => void } | null;
	/** Animals being sold (one or many). */
	selling: { caravans: CaravanSummary[]; onDone?: () => void } | null;
	/** Animals being castrated (from selection or batch). */
	castrating: { caravans: CaravanSummary[]; onDone?: () => void } | null;
	/** Animal whose castration is being voided. */
	voidingCastration: CaravanSummary | null;
	/** Animals being dehorned (from selection or batch). */
	dehorning: { caravans: CaravanSummary[]; onDone?: () => void } | null;
	/** Animal whose dehorning is being voided. */
	voidingDehorning: CaravanSummary | null;
	/** Female whose abortion is being registered. */
	aborting: CaravanSummary | null;
	/** Animals whose category is being changed by hand (from the selection). */
	recategorizing: { caravans: CaravanSummary[]; onDone?: () => void } | null;
	openView: (caravan: CaravanSummary) => void;
	openWeigh: (caravan: CaravanSummary) => void;
	openEdit: (caravan: CaravanSummary) => void;
	openCreate: (defaultBatchId?: number) => void;
	openBreeding: (caravans: CaravanSummary[], onSaved?: () => void) => void;
	openDeath: (caravans: CaravanSummary[], onDone?: () => void) => void;
	openSell: (caravans: CaravanSummary[], onDone?: () => void) => void;
	openCastrate: (caravans: CaravanSummary[], onDone?: () => void) => void;
	openVoidCastration: (caravan: CaravanSummary) => void;
	openDehorn: (caravans: CaravanSummary[], onDone?: () => void) => void;
	openVoidDehorning: (caravan: CaravanSummary) => void;
	openAbort: (caravan: CaravanSummary) => void;
	openRecategorize: (caravans: CaravanSummary[], onDone?: () => void) => void;
	closeView: () => void;
	closeWeigh: () => void;
	closeForm: () => void;
	closeBreeding: () => void;
	closeDeath: () => void;
	closeSell: () => void;
	closeCastrate: () => void;
	closeVoidCastration: () => void;
	closeDehorn: () => void;
	closeVoidDehorning: () => void;
	closeAbort: () => void;
	closeRecategorize: () => void;
}

/**
 * Which caravan dialog is open (detail drawer, weighing, create/edit form, breeding eligibility)
 * and for which caravan.
 */
export function useHerdCaravanDialogs(): HerdCaravanDialogsState {
	const [viewing, setViewing] = useState<CaravanSummary | null>(null);
	const [weighing, setWeighing] = useState<CaravanSummary | null>(null);
	const [form, setForm] = useState<HerdCaravanDialogsState['form']>(null);
	const [breeding, setBreeding] = useState<HerdCaravanDialogsState['breeding']>(null);
	const [dying, setDying] = useState<HerdCaravanDialogsState['dying']>(null);
	const [selling, setSelling] = useState<HerdCaravanDialogsState['selling']>(null);
	const [castrating, setCastrating] = useState<HerdCaravanDialogsState['castrating']>(null);
	const [voidingCastration, setVoidingCastration] = useState<HerdCaravanDialogsState['voidingCastration']>(null);
	const [dehorning, setDehorning] = useState<HerdCaravanDialogsState['dehorning']>(null);
	const [voidingDehorning, setVoidingDehorning] = useState<HerdCaravanDialogsState['voidingDehorning']>(null);
	const [aborting, setAborting] = useState<HerdCaravanDialogsState['aborting']>(null);
	const [recategorizing, setRecategorizing] = useState<HerdCaravanDialogsState['recategorizing']>(null);

	return {
		viewing,
		weighing,
		form,
		breeding,
		dying,
		selling,
		castrating,
		voidingCastration,
		dehorning,
		voidingDehorning,
		aborting,
		recategorizing,
		openView: useCallback((caravan: CaravanSummary) => setViewing(caravan), []),
		openWeigh: useCallback((caravan: CaravanSummary) => setWeighing(caravan), []),
		openEdit: useCallback((caravan: CaravanSummary) => setForm({ mode: 'edit', caravan }), []),
		openCreate: useCallback(
			(defaultBatchId?: number) => setForm({ mode: 'create', caravan: null, defaultBatchId }),
			[]
		),
		closeView: useCallback(() => setViewing(null), []),
		closeWeigh: useCallback(() => setWeighing(null), []),
		closeForm: useCallback(() => setForm(null), []),
		openBreeding: useCallback(
			(caravans: CaravanSummary[], onSaved?: () => void) => setBreeding({ caravans, onSaved }),
			[]
		),
		closeBreeding: useCallback(() => setBreeding(null), []),
		openDeath: useCallback((caravans: CaravanSummary[], onDone?: () => void) => setDying({ caravans, onDone }), []),
		closeDeath: useCallback(() => setDying(null), []),
		openSell: useCallback(
			(caravans: CaravanSummary[], onDone?: () => void) => setSelling({ caravans, onDone }),
			[]
		),
		closeSell: useCallback(() => setSelling(null), []),
		openCastrate: useCallback(
			(caravans: CaravanSummary[], onDone?: () => void) => setCastrating({ caravans, onDone }),
			[]
		),
		closeCastrate: useCallback(() => setCastrating(null), []),
		openVoidCastration: useCallback((caravan: CaravanSummary) => setVoidingCastration(caravan), []),
		closeVoidCastration: useCallback(() => setVoidingCastration(null), []),
		openDehorn: useCallback(
			(caravans: CaravanSummary[], onDone?: () => void) => setDehorning({ caravans, onDone }),
			[]
		),
		closeDehorn: useCallback(() => setDehorning(null), []),
		openVoidDehorning: useCallback((caravan: CaravanSummary) => setVoidingDehorning(caravan), []),
		closeVoidDehorning: useCallback(() => setVoidingDehorning(null), []),
		openAbort: useCallback((caravan: CaravanSummary) => setAborting(caravan), []),
		closeAbort: useCallback(() => setAborting(null), []),
		openRecategorize: useCallback(
			(caravans: CaravanSummary[], onDone?: () => void) => setRecategorizing({ caravans, onDone }),
			[]
		),
		closeRecategorize: useCallback(() => setRecategorizing(null), [])
	};
}
