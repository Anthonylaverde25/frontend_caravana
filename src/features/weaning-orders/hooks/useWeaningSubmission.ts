import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
	RegisterWeaningUseCase,
	type RegisteredWeaning
} from '@/core/weaning-orders/application/use-cases/RegisterWeaningUseCase';
import {
	type SaveWeaningOrderInput,
	SaveWeaningOrderUseCase,
	type SavingStep
} from '@/core/weaning-orders/application/use-cases/SaveWeaningOrderUseCase';
import type { WeaningDeclaration } from '@/core/weaning-orders/domain/entities/WeaningDeclaration';
import type { RegisterWeaningResult, WeaningOrder } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import { type WeaningAttempt, WeaningRejectedError } from '@/core/weaning-orders/domain/errors/WeaningErrors';
import { ordersByActivityText } from '../types';
import { weaningOrderRepository } from '../weaningOrderRepository';
import { announceExecution, useInvalidateWeaningOrders } from './useWeaningOrderMutations';

const saveOrder = new SaveWeaningOrderUseCase(weaningOrderRepository);
const registerWeaning = new RegisterWeaningUseCase(weaningOrderRepository);

/** What is said when the server gave no reason. */
const FAILED: Record<Exclude<WeaningAttempt, 'execute'>, string> = {
	create: 'No se pudo crear la orden de destete',
	update: 'No se pudo guardar el borrador',
	issue: 'No se pudo emitir la orden',
	register: 'No se pudo registrar el destete'
};

const announceFailure = (error: unknown) => {
	// The window that executes an order shows its refusals itself.
	if (!(error instanceof WeaningRejectedError) || error.attempt === 'execute') return;

	// Refused calf by calf: the grid marks each one, the toast would only repeat it.
	if (error.calves.length > 0 && error.attempt !== 'issue') return;

	toast.error(error.reason ?? FAILED[error.attempt]);
};

const announceCreated = (order: WeaningOrder) => {
	const isDraft = order.status === 'DRAFT';

	// Calves sent to batches of two activities are one order per activity.
	if (order.related_orders?.length) {
		const orders = ordersByActivityText(order, order.related_orders);
		toast.success(
			isDraft
				? `Borradores ${orders} guardados: una orden por actividad`
				: `Órdenes ${orders} emitidas: una por actividad`,
			{ duration: 10000 }
		);
		return;
	}

	toast.success(isDraft ? `Borrador ${order.code} guardado` : `Orden ${order.code} emitida`);
};

const announceSaved = (step: SavingStep, order: WeaningOrder) => {
	if (step === 'create') announceCreated(order);
	else toast.success(step === 'update' ? `Borrador ${order.code} actualizado` : `Orden ${order.code} emitida`);
};

const announceRegistered = ({ order, related_orders: related = [], warnings }: RegisterWeaningResult) => {
	toast.success(
		related.length
			? `Destete registrado en ${related.length + 1} órdenes, una por actividad: ${ordersByActivityText(order, related)}`
			: `Destete ${order.code} registrado: ${order.weaned_head_count} crías destetadas`,
		related.length ? { duration: 10000 } : undefined
	);
	warnings.forEach((warning) => toast.warning(warning.message, { duration: 10000 }));
};

/** "Guardar borrador", "Crear y emitir", "Guardar cambios" and "Guardar y emitir". */
export function useSaveWeaningOrder() {
	const invalidate = useInvalidateWeaningOrders();

	return useMutation({
		mutationFn: (input: Omit<SaveWeaningOrderInput, 'onSaved'>) =>
			saveOrder.execute({
				...input,
				onSaved: (step, order) => {
					invalidate();
					announceSaved(step, order);
				}
			}),
		onError: announceFailure
	});
}

/** "Registrar destete" and "Registrar destetadas": the weaning already happened. */
export function useRegisterWeaning() {
	const invalidate = useInvalidateWeaningOrders();

	return useMutation({
		mutationFn: (declaration: WeaningDeclaration): Promise<RegisteredWeaning> =>
			registerWeaning.execute(declaration),
		onSuccess: ({ registered, executed }) => {
			invalidate(true);

			if (executed) announceExecution(executed);
			else announceRegistered(registered);
		},
		onError: announceFailure
	});
}
