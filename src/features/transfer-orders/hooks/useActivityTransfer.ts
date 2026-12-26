import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
	type RegisterTransferInput,
	RegisterTransferUseCase
} from '@/core/transfer-orders/application/use-cases/RegisterTransferUseCase';
import type {
	EmitTransferOrderPayload,
	RegisterTransferResult
} from '@/core/transfer-orders/domain/entities/TransferOrder';
import { MotherCalfSeparationError, TransferRejectedError } from '@/core/transfer-orders/domain/errors/TransferErrors';
import { transferOrderRepository } from '../transferOrderRepository';
import { useInvalidateOrders } from './useTransferOrderMutations';

const registerTransfer = new RegisterTransferUseCase(transferOrderRepository);

const reasonOf = (error: unknown, fallback: string): string =>
	(error instanceof TransferRejectedError ? error.reason : null) ?? fallback;

/**
 * "Transferir" and "Registrar transferencia": the movement happens now or already happened in the
 * field. Its orders are born executed, so the animals, the batches and their curves change with them.
 */
export function useRegisterTransfer() {
	const invalidate = useInvalidateOrders();

	const announce = ({ order, warnings }: RegisterTransferResult) => {
		invalidate(true);
		toast.success(`Transferencia ${order.code} registrada: ${order.moved_head_count} animales movidos`);
		// What the chute data could not change is said, not swallowed (a dentition that went down).
		warnings.forEach((warning) => toast.warning(warning.message, { duration: 10000 }));
	};

	return useMutation({
		mutationFn: (input: Omit<RegisterTransferInput, 'onRegistered'>) =>
			registerTransfer.execute({ ...input, onRegistered: announce }),
		onError: (error) => {
			// The question was cancelled: the user already knows why it did not move.
			if (error instanceof MotherCalfSeparationError) return;

			toast.error(reasonOf(error, 'No se pudo registrar la transferencia'));
		}
	});
}

/**
 * "Emitir orden" towards several activities: one order per destination activity, created together
 * by the backend, all or none.
 */
export function useCreateTransferOrders() {
	const invalidate = useInvalidateOrders();

	return useMutation({
		mutationFn: (orders: EmitTransferOrderPayload[]) => transferOrderRepository.createAll(orders),
		onSuccess: (orders) => {
			invalidate();
			const codes = orders.map((order) => order.code).join(', ');
			toast.success(
				orders.length === 1 ? `Orden ${codes} emitida` : `${orders.length} órdenes emitidas: ${codes}`
			);
		},
		onError: (error) => toast.error(reasonOf(error, 'No se pudieron emitir las órdenes'))
	});
}
