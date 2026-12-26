import { expect, it, vi } from 'vitest';
import type { BirthOrderStart } from '../../domain/entities/BirthOrderStart';
import { emptyBirthHeader } from '../../domain/entities/BirthOrderStart';
import type { IBirthOrderRepository } from '../../domain/repositories/IBirthOrderRepository';
import { BirthOrderRejectedError } from '../../domain/errors/BirthOrderErrors';
import { SaveBirthOrderUseCase } from './SaveBirthOrderUseCase';

const start: BirthOrderStart = { orderId: null, orderCode: null, motherIds: [1], header: emptyBirthHeader() };
const repositoryWith = (methods: Partial<Record<keyof IBirthOrderRepository, unknown>>) =>
	Object.fromEntries(
		Object.entries(methods).map(([name, answer]) => [
			name,
			answer instanceof Error ? vi.fn().mockRejectedValue(answer) : vi.fn().mockResolvedValue(answer)
		])
	) as unknown as IBirthOrderRepository;

it('creates a new order already issued, in one step', async () => {
	const repository = repositoryWith({ create: { id: 5 } });
	const onSaved = vi.fn();

	const id = await new SaveBirthOrderUseCase(repository).execute({ start, draftId: null, issue: true, onSaved });

	expect(id).toBe(5);
	expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ issue: true }));
	expect(onSaved.mock.calls).toEqual([['create', { id: 5 }]]);
});

it('tells the draft was saved although it could not be issued', async () => {
	const refused = new BirthOrderRejectedError('issue', 'La V-1 ya no está preñada.');
	const repository = repositoryWith({ update: { id: 9 }, issue: refused });
	const onSaved = vi.fn();

	await expect(
		new SaveBirthOrderUseCase(repository).execute({ start, draftId: 9, issue: true, onSaved })
	).rejects.toBe(refused);
	expect(repository.update).toHaveBeenCalledWith(9, expect.objectContaining({ issue: false }));
	expect(onSaved.mock.calls).toEqual([['update', { id: 9 }]]);
});
