/* Characterization of "Cerrar orden": asserted at the HTTP and snackbar edges. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	snack: vi.fn(),
	invalidate: vi.fn(),
	refetch: vi.fn(),
	done: vi.fn(),
	pending: vi.fn(),
	slots: [] as unknown[],
	cursor: 0,
	ctx: {} as Record<string, unknown>,
	questions: {} as Record<string, unknown>,
	origins: undefined as unknown,
	notInseminated: [] as unknown[]
}));
vi.mock('react', async (original) => ({
	...(await original<object>()),
	useMemo: (fn: () => unknown) => fn(),
	useCallback: (fn: unknown) => fn,
	useState: (initial: unknown) => {
		const i = h.cursor++;

		if (!(i in h.slots)) h.slots[i] = typeof initial === 'function' ? initial() : initial;

		return [
			h.slots[i],
			(v: unknown) => {
				h.slots[i] = typeof v === 'function' ? v(h.slots[i]) : v;
			}
		];
	}
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: h.snack }) }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeEmployeeId: 77 }) }));
vi.mock('@/features/gestation/hooks/useServiceOrderBullOrigins', () => ({
	useServiceOrderBullOrigins: () => ({ data: h.origins })
}));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('../../diagnosis-entry/useDiagnosisRoundContext', () => ({ useDiagnosisRoundContext: () => h.ctx }));
vi.mock('../../insemination-entry/useNotInseminated', () => ({
	useNotInseminated: () => ({ payload: () => h.notInseminated })
}));
vi.mock('@tanstack/react-query', () => ({
	useQuery: () => ({ data: h.questions, isLoading: false, refetch: h.refetch }),
	useQueryClient: () => ({ invalidateQueries: h.invalidate }),
	useMutation: (o: {
		mutationFn: (v: unknown) => Promise<unknown>;
		onSuccess?: () => void;
		onSettled?: () => void;
	}) => ({
		isPending: false,
		mutateAsync: async (v: unknown) => {
			try {
				const data = await o.mutationFn(v);
				o.onSuccess?.();
				return data;
			} finally {
				o.onSettled?.();
			}
		}
	})
}));

import { useCloseDiagnosisFlow } from './useCloseDiagnosisFlow';

const female = (id: number, status = 'UNCHECKED', extra = {}) => ({
	female_caravan_id: id,
	identification: `AR${id}`,
	reproductive_status: status,
	exposed_until: '2026-10-01',
	diagnosed_at: '2026-11-01',
	current_batch_id: 5,
	current_batch_name: 'Vientres',
	entry_kind: 'PLANNED',
	other_order: null,
	...extra
});
const value = (result: string, extra = {}) => ({
	result,
	gestation_stage: null,
	gestation_months: null,
	empty_destination_batch_id: null,
	not_diagnosed_reason: null,
	not_diagnosed_notes: '',
	...extra
});
const order = (extra = {}) =>
	({
		id: 9,
		code: 'SO-9',
		status: 'BULLS_WITHDRAWN',
		batches: [{ batch_id: 5, exit_reason: null }],
		...extra
	}) as never;
const heifer = (id: number, asks = false) => ({
	caravan_id: id,
	identification: `AR${id}`,
	calved: false,
	asks_replacement: asks,
	weight: null
});
const breedingQuestion = {
	batch_id: 5,
	batch_name: 'Vientres',
	paddock_id: 1,
	paddock_name: 'Loma',
	females: [heifer(1, true), heifer(2)],
	suggested: null,
	whole_batch_problem: null,
	not_pregnant: 1,
	castrated_males: 0,
	targets: [{ id: 30, name: 'Cría 1', paddock_name: null, same_paddock: false }]
};
const conceptionQuestion = {
	key: '4:2026-08-01',
	order_id: 4,
	order_code: 'SO-4',
	title: '',
	context: [],
	options: [],
	females: [{ caravan_id: 1, identification: 'AR1', months: 5 }]
};

function flow(o: never, options = {}) {
	return () => {
		h.cursor = 0;
		return useCloseDiagnosisFlow(o, {
			closingDate: '2026-11-20',
			onDone: h.done,
			onPending: h.pending,
			...options
		} as never);
	};
}

const said = () => h.snack.mock.calls.map(([m, o]) => [m, o.variant]);
const sent = () => h.post.mock.calls;
const refuse = (data: unknown) => h.post.mockRejectedValueOnce({ response: { data } });

beforeEach(() => {
	[h.post, h.snack, h.invalidate, h.refetch, h.done, h.pending].forEach((f) => f.mockReset());
	h.slots = [];
	h.ctx = {
		diagnosis: { females: [female(1, 'PREGNANT'), female(2), female(3, 'EMPTY')] },
		activeBullIds: [],
		bulls: [],
		bullDestinationsFor: () => []
	};
	h.origins = undefined;
	h.questions = { conception_questions: [], breeding_questions: [] };
	h.notInseminated = [];
	h.post.mockResolvedValue({ data: { continuation_order: null, transfer_order: null } });
});

describe('Cerrar orden', () => {
	it('sends the missing verdicts with the closing', async () => {
		const at = flow(order(), {
			entries: {
				2: value('PREGNANT', { gestation_months: 3 }),
				4: value('NOT_DIAGNOSED', { not_diagnosed_reason: 'OTHER', not_diagnosed_notes: ' renga ' })
			}
		});
		at().updateDecisions({ observations: '  ok ', emptiesTargets: { 5: 40, 6: 41 } });
		h.post.mockResolvedValueOnce({
			data: {
				continuation_order: { code: 'SO-10' },
				transfer_order: { code: 'TR-1' },
				breeding_steps: [{ message: '2 pasaron.' }],
				conception_warnings: ['AR1: antes']
			}
		});
		await at().submit();
		expect(sent()).toMatchInlineSnapshot(`
			[
			  [
			    "/service-orders/9/close-diagnosis",
			    {
			      "breeding_steps": [],
			      "bull_action": null,
			      "bull_destination_batch_id": null,
			      "closing_date": "2026-11-20",
			      "completed_by_employee_id": 77,
			      "conception_origins": [],
			      "diagnoses": [
			        {
			          "caravan_id": 2,
			          "empty_destination_batch_id": null,
			          "gestation_months": 3,
			          "gestation_stage": null,
			          "is_pregnant": true,
			        },
			      ],
			      "empties_targets": [
			        {
			          "batch_id": 5,
			          "target_batch_id": 40,
			        },
			      ],
			      "not_diagnosed": [
			        {
			          "female_caravan_id": 4,
			          "notes": "renga",
			          "reason": "OTHER",
			        },
			      ],
			      "not_inseminated_reasons": [],
			      "observations": "ok",
			      "remaining_females_action": null,
			      "remaining_females_target_batch_id": null,
			      "round_date": "2026-11-20",
			      "scheduled_movement_date": null,
			    },
			  ],
			]
		`);
		expect(said()).toMatchInlineSnapshot(`
			[
			  [
			    "Orden SO-9 cerrada con su diagnóstico: continúa en la orden SO-10, traslado de toros programado (TR-1). 2 pasaron.",
			    "success",
			  ],
			  [
			    "AR1: antes Quedó como novedad en la orden.",
			    "warning",
			  ],
			]
		`);
		expect([h.done.mock.calls.length, h.invalidate.mock.calls]).toMatchInlineSnapshot(`
			[
			  1,
			  [
			    [
			      {
			        "queryKey": [
			          "service-orders",
			        ],
			      },
			    ],
			    [
			      {
			        "queryKey": [
			          "batches",
			        ],
			      },
			    ],
			    [
			      {
			        "queryKey": [
			          "caravans",
			        ],
			      },
			    ],
			    [
			      {
			        "queryKey": [
			          "caravan-reproductive-history",
			        ],
			      },
			    ],
			    [
			      {
			        "queryKey": [
			          "breeding-steps",
			        ],
			      },
			    ],
			  ],
			]
		`);
	});
	it('asks what happens to the bulls and to who stays with them', async () => {
		h.ctx.activeBullIds = [8];
		const at = flow(order({ status: 'APPROVED' }));
		const steps = [at().steps, at().step];
		at().next();
		const problems = [] as unknown[];
		for (const patch of [
			{},
			{ bullAction: 'SCHEDULE' },
			{ bullDestinationBatchId: 50, scheduledMovementDate: '2026-11-01' },
			{ scheduledMovementDate: '2026-12-01' },
			{ remainingAction: 'MOVE_OUT' }
		]) {
			at().updateDecisions(patch as never);
			await at().submit();
			problems.push(said().at(-1));
		}
		expect([steps, at().step, problems, sent().length]).toMatchInlineSnapshot(`
			[
			  [
			    [
			      "confirm",
			      "bulls",
			    ],
			    "confirm",
			  ],
			  "bulls",
			  [
			    [
			      "Indicá qué pasa con los toros.",
			      "warning",
			    ],
			    [
			      "Elegí el lote de destino de los toros.",
			      "warning",
			    ],
			    [
			      "La fecha programada no puede ser anterior al cierre.",
			      "warning",
			    ],
			    [
			      "Decidí qué pasa con los vientres no preñados que quedarían con los toros.",
			      "warning",
			    ],
			    [
			      "Elegí el lote al que salen los vientres no preñados.",
			      "warning",
			    ],
			  ],
			  0,
			]
		`);
		at().updateDecisions({ remainingTargetBatchId: 60, emptiesTargets: { 5: 40 } });
		await at().submit();
		expect(sent()).toMatchInlineSnapshot(`
			[
			  [
			    "/service-orders/9/close-diagnosis",
			    {
			      "breeding_steps": [],
			      "bull_action": "SCHEDULE",
			      "bull_destination_batch_id": 50,
			      "closing_date": "2026-11-20",
			      "completed_by_employee_id": 77,
			      "conception_origins": [],
			      "diagnoses": [],
			      "empties_targets": [],
			      "not_diagnosed": [],
			      "not_inseminated_reasons": [],
			      "observations": null,
			      "remaining_females_action": "MOVE_OUT",
			      "remaining_females_target_batch_id": 60,
			      "round_date": "2026-11-20",
			      "scheduled_movement_date": "2026-12-01",
			    },
			  ],
			]
		`);
	});
	it('sends the bulls that leave now back to the batch they came from', async () => {
		h.ctx = {
			...h.ctx,
			activeBullIds: [8],
			bulls: [{ id: 8, identification: 'T-08' }],
			bullDestinationsFor: () => [
				{ id: 48, name: 'Torada', hasBulls: true },
				{ id: 50, name: 'Otro', hasBulls: false }
			]
		};
		h.origins = new Map([[8, { caravan_id: 8, batch_id: 48, batch_name: 'Torada', moved_on: null }]]);
		const at = flow(order({ status: 'APPROVED' }));
		const seen = () => [at().decisions.bullDestinationBatchId, at().bullReturn.options.length];
		const before = seen();
		at().updateDecisions({ bullAction: 'MOVE_NOW' });
		const now = seen();
		at().updateDecisions({ bullAction: 'SCHEDULE' });
		const later = seen();
		at().updateDecisions({ bullAction: 'MOVE_NOW' });
		await at().submit();

		expect([before, now, later]).toEqual([
			[null, 2],
			[48, 2],
			[null, 1]
		]);
		expect(sent()[0][1]).toMatchObject({ bull_action: 'MOVE_NOW', bull_destination_batch_id: 48 });
	});
	it('sends each bull back to his own batch when they came from different ones', async () => {
		h.ctx = {
			...h.ctx,
			activeBullIds: [8, 9],
			bulls: [
				{ id: 8, identification: 'T-08' },
				{ id: 9, identification: 'T-09' }
			],
			bullDestinationsFor: () => [48, 50, 51].map((id) => ({ id, name: `Lote ${id}`, hasBulls: false }))
		};
		h.origins = new Map([
			[8, { caravan_id: 8, batch_id: 48, batch_name: 'Torada', moved_on: null }],
			[9, { caravan_id: 9, batch_id: 50, batch_name: 'Otra', moved_on: null }]
		]);
		const at = flow(order({ status: 'APPROVED' }));
		at().updateDecisions({ bullAction: 'SCHEDULE' });
		await at().submit();
		expect(sent()).toHaveLength(0);

		at().updateDecisions({ bullAction: 'MOVE_NOW' });
		expect(at().decisions.bullDestinations).toEqual({ 8: 48, 9: 50 });
		at().updateDecisions({ bullDestinations: { 8: 48, 9: 51 } });
		await at().submit();
		expect(sent()[0][1]).toMatchObject({
			bull_destination_batch_id: null,
			bull_destinations: [
				{ male_caravan_id: 8, destination_batch_id: 48 },
				{ male_caravan_id: 9, destination_batch_id: 51 }
			]
		});
	});
	it.each([['MOVE_NOW'], ['STAY']])('bulls %s', async (bullAction) => {
		h.ctx.activeBullIds = [8];
		const at = flow(order({ status: 'APPROVED' }));
		at().updateDecisions({
			bullAction: bullAction as never,
			bullDestinationBatchId: 50,
			remainingAction: 'CONTINUE_SERVICE',
			remainingTargetBatchId: 60,
			emptiesTargets: { 5: 40 }
		});
		await at().submit();
		expect(sent()[0][1]).toMatchSnapshot();
	});
	it('does not close without the answers on conception and Cría', async () => {
		h.questions = { conception_questions: [conceptionQuestion], breeding_questions: [breedingQuestion] };
		const at = flow(order());
		at().next();
		expect([at().step, said(), at().conception.errors]).toMatchInlineSnapshot(`
			[
			  "confirm",
			  [
			    [
			      "Falta decir cuándo se preñaron.",
			      "warning",
			    ],
			  ],
			  {
			    "4:2026-08-01": "Respondé cuándo se preñaron para cerrar la orden.",
			  },
			]
		`);
		at().conception.answer([1], 'BEFORE');
		expect([at().projection.pregnant, at().projection.inOtherOrder]).toEqual([0, 1]);
		at().next();
		await at().submit();
		expect([at().step, said().at(-1), at().breeding.errorsOf(5), at().empties, sent().length])
			.toMatchInlineSnapshot(`
			[
			  "breeding",
			  [
			    "Falta decir cómo pasan a Cría.",
			    "warning",
			  ],
			  {
			    "answer": "Elegí cómo pasan a Cría.",
			  },
			  {
			    "breeding": [
			      {
			        "batchId": 5,
			        "batchName": "Vientres",
			        "femaleIds": [
			          3,
			        ],
			      },
			    ],
			    "others": [],
			  },
			  0,
			]
		`);
	});
	it.each([
		['EXISTING_BATCH', { targetBatchId: 30, chosenIds: [1], rest: 'LATER', toReplacement: true }],
		['NEW_BATCH', { newBatchName: ' Cría 2 ', toReplacement: false }],
		['WHOLE_BATCH', { toReplacement: true }],
		['FOR_SALE', {}],
		['LATER', {}]
	])('to Cría: %s', async (answer, draft) => {
		h.questions = { conception_questions: [conceptionQuestion], breeding_questions: [breedingQuestion] };
		h.notInseminated = [{ female_caravan_id: 12, reason: null }];
		const at = flow(order());
		at().conception.answer([1], 'IN_SERVICE');
		at().breeding.update(5, { answer, ...draft } as never);
		await at().submit();
		const { breeding_steps, conception_origins, not_inseminated_reasons } = sent()[0][1];
		expect({ breeding_steps, conception_origins, not_inseminated_reasons }).toMatchSnapshot();
	});
	it('hands over the females the server still finds pending', async () => {
		refuse({ code: 'PENDING_DIAGNOSES', message: 'Falta 1', pending_female_ids: [2] });
		await flow(order())().submit();
		refuse({ code: 'PENDING_DIAGNOSES' });
		await flow(order())().submit();
		expect([h.pending.mock.calls, said(), h.done.mock.calls.length, h.invalidate.mock.calls.length])
			.toMatchInlineSnapshot(`
			[
			  [
			    [
			      [
			        2,
			      ],
			      "Falta 1",
			    ],
			    [
			      [],
			      "Faltan diagnósticos para cerrar la orden.",
			    ],
			  ],
			  [],
			  0,
			  0,
			]
		`);
	});
	it('takes a refused answer to its step', async () => {
		h.questions = { conception_questions: [conceptionQuestion], breeding_questions: [breedingQuestion] };
		const at = flow(order());
		at().conception.answer([1], 'IN_SERVICE');
		at().breeding.update(5, { answer: 'LATER' });
		refuse({ message: 'Revisá', errors: { 'breeding_steps.5.target_batch_id': ['No existe'] } });
		await at().submit();
		const breeding = [at().step, at().breeding.errorsOf(5), h.refetch.mock.calls.length];
		refuse({ message: 'Origen', errors: { 'conception_origins.4:2026-08-01': ['Respondé'] } });
		await at().submit();
		expect([breeding, at().step, at().conception.errors, h.refetch.mock.calls.length, said()])
			.toMatchInlineSnapshot(`
			[
			  [
			    "breeding",
			    {
			      "target_batch_id": "No existe",
			    },
			    1,
			  ],
			  "confirm",
			  {
			    "4:2026-08-01": "Respondé",
			  },
			  1,
			  [
			    [
			      "Revisá",
			      "error",
			    ],
			    [
			      "Origen",
			      "error",
			    ],
			  ],
			]
		`);
	});
	it('tells any other refusal', async () => {
		refuse({ code: 'X', message: 'Regla' });
		await flow(order())().submit();
		h.post.mockRejectedValueOnce(new Error('Network Error'));
		await flow(order())().submit();
		expect([said(), h.done.mock.calls.length]).toMatchInlineSnapshot(`
			[
			  [
			    [
			      "Regla",
			      "warning",
			    ],
			    [
			      "No se pudo cerrar la orden.",
			      "error",
			    ],
			  ],
			  0,
			]
		`);
	});
});
