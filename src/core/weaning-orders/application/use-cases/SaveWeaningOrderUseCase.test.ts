import { expect, it, vi } from 'vitest';
import type { WeaningDeclaration } from '../../domain/entities/WeaningDeclaration';
import type { IWeaningOrderRepository } from '../../domain/repositories/IWeaningOrderRepository';
import { WeaningRejectedError } from '../../domain/errors/WeaningErrors';
import { RegisterWeaningUseCase } from './RegisterWeaningUseCase';
import { SaveWeaningOrderUseCase } from './SaveWeaningOrderUseCase';

const declaration: WeaningDeclaration = {
	calfIds: [1],
	destinationMode: 'single',
	destinations: [{ key: 'a', kind: 'stay', batchId: null, name: '', isConfined: null }],
	header: {
		weaningDate: '2026-12-20',
		weaningType: '',
		employeeId: null,
		completedByEmployeeId: null,
		responsable: '',
		observations: ''
	},
	categoryMode: 'KEEP',
	calves: {},
	sourceOrder: null,
	weighingIncident: null
};
const repositoryWith = (methods: Partial<Record<keyof IWeaningOrderRepository, unknown>>) =>
	Object.fromEntries(
		Object.entries(methods).map(([name, answer]) => [
			name,
			answer instanceof Error ? vi.fn().mockRejectedValue(answer) : vi.fn().mockResolvedValue(answer)
		])
	) as unknown as IWeaningOrderRepository;

it('creates a new order already issued, in one step', async () => {
	const repository = repositoryWith({ create: { id: 5 } });
	const onSaved = vi.fn();

	const id = await new SaveWeaningOrderUseCase(repository).execute({
		declaration,
		draftId: null,
		issue: true,
		onSaved
	});

	expect(id).toBe(5);
	expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ issue: true }));
	expect(onSaved.mock.calls).toEqual([['create', { id: 5 }]]);
});

it('tells the draft was saved although it could not be issued', async () => {
	const refused = new WeaningRejectedError('issue', 'Hay crías en otra orden.');
	const repository = repositoryWith({ update: { id: 9 }, issue: refused });
	const onSaved = vi.fn();

	await expect(
		new SaveWeaningOrderUseCase(repository).execute({ declaration, draftId: 9, issue: true, onSaved })
	).rejects.toBe(refused);
	expect(onSaved.mock.calls).toEqual([['update', { id: 9 }]]);
});

it('registers calves without an order, and executes the order of those that have one', async () => {
	const repository = repositoryWith({ register: { order: { id: 5 } }, execute: { weaning_order: null } });
	const register = new RegisterWeaningUseCase(repository);
	const sourceOrder = { id: 9, code: 'DS-9', plannedDestinations: 'single|stay', plannedType: '' as const };

	expect(await register.execute(declaration)).toMatchObject({ orderId: 5, executed: null });
	expect(await register.execute({ ...declaration, sourceOrder })).toMatchObject({ orderId: 9, registered: null });
	expect(repository.register).toHaveBeenCalledOnce();
	expect(repository.execute).toHaveBeenCalledWith(9, expect.objectContaining({ caravan_ids: [1] }));
});
