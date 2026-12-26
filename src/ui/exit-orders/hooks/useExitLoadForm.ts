import { useEffect, useMemo, useRef, useState } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import {
	EMPTY_PRICING,
	type ExitDteDraft,
	type ExitHeader,
	type ExitLoadMode,
	type ExitPricing,
	type ExitRow
} from '@/core/exit-orders/domain/entities/ExitLoad';
import { type ExitServerErrors, NO_ERRORS } from '@/core/exit-orders/domain/rules/exitLoadErrors';
import { dteHeadsOf, dtePayloadOf, exitLoadPayloads } from '@/core/exit-orders/domain/rules/exitLoadPayload';
import { exitLoadProblems } from '@/core/exit-orders/domain/rules/exitLoadProblems';
import {
	addToLoad,
	calvesByMother,
	linesOf,
	linesToLoad,
	rowOfLine,
	totalsOf,
	withLastWeights
} from '@/core/exit-orders/domain/rules/exitLoadRows';
import {
	balanceByCategory,
	categoryOf,
	priceRows,
	pricingGap,
	pricingOfLines
} from '@/core/exit-orders/domain/rules/exitPricing';
import { useCalvesAtFoot } from '@/features/exit-orders/hooks/useExitOrders';
import type { CalfAtFootDecision, ExitOrder } from '@/features/exit-orders/types';
import { localToday } from '../components/exitOrderFormat';
import type { ExitLoadPrefill } from '../components/load/exitRows';
import type { ExitCandidate } from './useExitCandidates';

/**
 * The state of the exit load in its three modes: issue an order, execute a load of one, or
 * register a sale that already happened. The rows say which animals and their kg; how the sale was
 * charged is asked once for the whole load (06 §3, rediseño del 28/10/2026).
 */
export function useExitLoadForm(
	mode: ExitLoadMode,
	order: ExitOrder | undefined,
	candidates: Map<number, ExitCandidate>,
	candidatesReady: boolean,
	prefill: ExitLoadPrefill | null
) {
	const { activeEmployeeId } = useCompany();
	const [header, setHeader] = useState<ExitHeader>({
		buyerId: null,
		exitDate: localToday(),
		employeeId: null,
		completedByEmployeeId: activeEmployeeId,
		responsable: '',
		observations: '',
		exitBatchId: null
	});
	const [dte, setDte] = useState<ExitDteDraft>({ number: '', date: localToday(), heads: '', headsTouched: false });
	// An issued order prices nothing unless the agreed $/kg is given; a sale starts asking per kg.
	const [pricing, setPricing] = useState<ExitPricing>(
		mode === 'issue' ? { ...EMPTY_PRICING, mode: 'NONE' } : EMPTY_PRICING
	);
	const [rows, setRows] = useState<ExitRow[]>([]);
	const [decisions, setDecisions] = useState<Record<number, CalfAtFootDecision>>({});
	const [errors, setErrors] = useState<ExitServerErrors>(NO_ERRORS);
	const initialized = useRef(false);

	// Filled once, when what it starts from has arrived: the order, or what "Vender" carried.
	useEffect(() => {
		if (initialized.current || !candidatesReady || (mode === 'execute' && order === undefined)) return;

		if (order) {
			const lines = linesToLoad(order, mode);
			setRows(lines.map((line) => rowOfLine(line, candidates.get(line.caravan_id)?.row)));
			// The $/kg agreed at issue comes back: the load starts from what was agreed.
			const agreed = pricingOfLines(lines);

			if (agreed) setPricing(agreed);

			setHeader((current) => ({
				...current,
				buyerId: order.buyer?.id ?? null,
				exitDate: mode === 'execute' ? localToday() : order.exit_date,
				employeeId: order.assignee?.id ?? null,
				completedByEmployeeId: activeEmployeeId ?? order.assignee?.id ?? null,
				responsable: order.responsable ?? '',
				observations: mode === 'execute' ? '' : (order.observations ?? '')
			}));
		} else if (prefill) {
			setRows(
				(prefill.rows ?? []).flatMap((pre) => {
					const candidate = candidates.get(pre.caravanId);

					return candidate ? [{ ...candidate.row, weight: pre.weight ?? '' }] : [];
				})
			);
			setHeader((current) => ({
				...current,
				buyerId: prefill.buyerId ?? null,
				exitDate: prefill.exitDate ?? current.exitDate
			}));
			setDecisions(prefill.calfDecisions ?? {});

			if (prefill.pricing) setPricing(prefill.pricing);

			if (prefill.dte) setDte({ ...prefill.dte, headsTouched: prefill.dte.heads !== '' });
		}

		initialized.current = true;
	}, [order, candidates, candidatesReady, prefill, mode, activeEmployeeId]);

	const { data: calfList = [] } = useCalvesAtFoot(mode === 'issue' ? [] : rows.map((row) => row.caravanId));
	const calves = useMemo(() => calvesByMother(calfList, rows), [calfList, rows]);
	const priced = useMemo(() => priceRows(rows, pricing, mode === 'issue'), [rows, pricing, mode]);
	const balance = useMemo(() => balanceByCategory(rows, priced), [rows, priced]);
	const missingCategoryPrices = balance.filter((group) => !pricing.categoryPrices[group.category]?.trim()).length;
	const totals = useMemo(() => totalsOf(rows, priced, calves, decisions), [rows, priced, calves, decisions]);
	const dteHeads = dteHeadsOf(dte, totals.heads);

	/** Adds the animals marked; a whole batch comes without its bulls away serving. */
	const addRows = (ids: number[], options: { fromBatch?: boolean } = {}) =>
		setRows((current) =>
			addToLoad(
				current,
				ids.flatMap((id) => candidates.get(id)?.row ?? []),
				options.fromBatch
			)
		);

	/** Marks or unmarks several at once: a whole batch from its group row, or every row. */
	const setLeaves = (ids: number[], leaves: boolean) => {
		const targets = new Set(ids);
		setRows((current) => current.map((row) => (targets.has(row.caravanId) ? { ...row, leaves } : row)));
	};

	const updateRow = (caravanId: number, patch: Partial<ExitRow>) => {
		setRows((current) => current.map((row) => (row.caravanId === caravanId ? { ...row, ...patch } : row)));
		// The objection was about the value just changed.
		setErrors((current) =>
			current.byRow[caravanId] ? { ...current, byRow: { ...current.byRow, [caravanId]: {} } } : current
		);
	};

	/** "Quitar lote": the batch leaves the list, not only the load. */
	const removeRows = (ids: number[]) => {
		const targets = new Set(ids);
		setRows((current) => current.filter((row) => !targets.has(row.caravanId)));
	};

	const fillLastWeights = () => setRows(withLastWeights);

	const dtePayload = dtePayloadOf(mode, dte, dteHeads);
	const lines = linesOf(rows, priced, calves, decisions);
	const leaving = rows.filter((row) => row.leaves);
	const missing = exitLoadProblems({
		mode,
		rows: rows.length,
		heads: totals.heads,
		header,
		dte: dtePayload,
		today: localToday()
	});

	return {
		mode,
		header,
		setHeader: (patch: Partial<ExitHeader>) => setHeader((current) => ({ ...current, ...patch })),
		dte: { ...dte, heads: dteHeads },
		setDte: (patch: Partial<ExitDteDraft>) =>
			setDte((current) => ({ ...current, ...patch, headsTouched: current.headsTouched || 'heads' in patch })),
		pricing,
		setPricing: (patch: Partial<ExitPricing>) => setPricing((current) => ({ ...current, ...patch })),
		pricingGap: mode === 'issue' ? null : pricingGap(pricing, missingCategoryPrices),
		balance,
		categoryOf,
		priced,
		rows,
		leaving,
		calves,
		decisions,
		setDecision: (motherId: number, decision: CalfAtFootDecision) =>
			setDecisions((current) => ({ ...current, [motherId]: decision })),
		totals,
		errors,
		setErrors,
		addRows,
		updateRow,
		setLeaves,
		removeRows,
		fillLastWeights,
		missing,
		problem: missing[0] ?? null,
		sentIds: leaving.map((row) => row.caravanId),
		payloads: exitLoadPayloads({ header, rows, priced, lines, dte: dtePayload })
	};
}

export type ExitLoadForm = ReturnType<typeof useExitLoadForm>;
