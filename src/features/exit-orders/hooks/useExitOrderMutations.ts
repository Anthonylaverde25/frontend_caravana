import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ExitOrderRejectedError } from '@/core/exit-orders/domain/errors/ExitOrderErrors';
import { BIRTH_ORDERS_KEY } from '@/features/birth-orders/hooks/useBirthOrders';
import type {
	CloseExitOrderPayload,
	ExecuteExitOrderPayload,
	ExitDtePayload,
	ExitLineDeathPayload,
	ExitOrder,
	IssueExitOrderPayload,
	RegisterExitPayload,
	VoidExitSalePayload
} from '../types';
import { exitOrderRepository } from '../exitOrderRepository';
import { EXIT_ORDERS_KEY } from './useExitOrders';

/** What an animal leaving the herd changes besides the order itself. */
const HERD_KEYS = [
	'caravans',
	'batches',
	'batch',
	'activities',
	'batch-weight-history',
	'caravan-movements',
	'service-orders',
	'untagged-calves',
	'death-batches',
	'partners',
	'paddocks'
];

const useInvalidate = () => {
	const queryClient = useQueryClient();

	return (alsoHerd = false) => {
		queryClient.invalidateQueries({ queryKey: [EXIT_ORDERS_KEY] });

		if (alsoHerd) {
			HERD_KEYS.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
			queryClient.invalidateQueries({ queryKey: [BIRTH_ORDERS_KEY] });
		}
	};
};

/**
 * "Emitir orden": commits the animals to the buyer until the load. A 422 is left to the caller
 * too, because its errors name rows of the grid.
 */
export function useIssueExitOrder() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, IssueExitOrderPayload>({
		mutationFn: (payload) => exitOrderRepository.issue(payload),
		onSuccess: (order) => {
			invalidate();
			toast.success(`Orden ${order.code} emitida: ${order.planned_head_count} animales`);
		}
	});
}

/** "Guardar cambios" on an issued order nothing left with yet: the roll is replaced. */
export function useUpdateExitOrder() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number; payload: IssueExitOrderPayload }>({
		mutationFn: ({ id, payload }) => exitOrderRepository.update(id, payload),
		onSuccess: (order) => {
			invalidate();
			toast.success(`Orden ${order.code} actualizada`);
		}
	});
}

/** "Registrar egreso" and "Vender": the order is born executed. */
export function useRegisterExit() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, RegisterExitPayload>({
		mutationFn: (payload) => exitOrderRepository.register(payload),
		onSuccess: (order) => {
			invalidate(true);
			toast.success(`Egreso ${order.code} registrado: ${order.exited_count} animal(es)`);
		}
	});
}

/** One load of an issued order: the animals that went up on the truck. */
export function useExecuteExitOrder() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number; payload: ExecuteExitOrderPayload }>({
		mutationFn: ({ id, payload }) => exitOrderRepository.execute(id, payload),
		onSuccess: (order) => {
			invalidate(true);
			toast.success(
				order.status === 'EXECUTED'
					? `Orden ${order.code} ejecutada: salieron ${order.exited_count} animales`
					: `Salida registrada en ${order.code}: quedan ${order.pending_count} pendientes`
			);
		}
	});
}

export function useCloseExitOrder() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number } & CloseExitOrderPayload>({
		mutationFn: ({ id, ...closing }) => exitOrderRepository.close(id, closing),
		onSuccess: (order) => {
			invalidate();
			toast.success(`Orden ${order.code} cerrada incompleta`);
		},
		onError: (error) => toast.error(error.firstReason ?? 'No se pudo cerrar la orden')
	});
}

/** Assigns or clears the responsible staff member for an open exit order. */
export function useAssignExitOrder() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number; employee_id: number | null }>({
		mutationFn: ({ id, employee_id }) => exitOrderRepository.assign(id, employee_id),
		onSuccess: (order) => {
			invalidate();
			toast.success(
				order.assignee?.name
					? `Responsable actualizado: ${order.assignee.name}`
					: `Orden ${order.code} marcada como sin asignar`
			);
		},
		onError: (error) => toast.error(error.firstReason ?? 'No se pudo actualizar el responsable')
	});
}

/** Records that a firm exit order was communicated via WhatsApp to a staff member. */
export function useRecordExitOrderWhatsAppNotification() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number; employee_id: number }>({
		mutationFn: ({ id, employee_id }) => exitOrderRepository.recordWhatsAppNotice(id, employee_id),
		onSuccess: () => invalidate(),
		onError: (error) => toast.error(error.firstReason ?? 'No se pudo registrar el envío por WhatsApp')
	});
}

export function useCancelExitOrder() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number; reason: string }>({
		mutationFn: ({ id, reason }) => exitOrderRepository.cancel(id, reason),
		onSuccess: (order) => {
			invalidate();
			toast.success(`Orden ${order.code} anulada`);
		},
		onError: (error) => toast.error(error.firstReason ?? 'No se pudo anular la orden')
	});
}

/**
 * «Anular venta»: the animals that left go back as if they had never left. The 422 (an animal
 * that cannot go back, a DTE not acknowledged) goes to the dialog.
 */
export function useVoidExitSale() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number } & VoidExitSalePayload>({
		mutationFn: ({ id, ...voiding }) => exitOrderRepository.voidSale(id, voiding),
		onSuccess: (order) => {
			invalidate(true);
			toast.success(`Venta ${order.code} anulada: los animales volvieron`);
		}
	});
}

/** A DTE loaded later, at any time but on a cancelled order. The 422 goes to the dialog. */
export function useAddExitOrderDte() {
	const invalidate = useInvalidate();

	return useMutation<ExitOrder, ExitOrderRejectedError, { id: number; payload: ExitDtePayload }>({
		mutationFn: ({ id, payload }) => exitOrderRepository.addDte(id, payload),
		onSuccess: (_, { payload }) => {
			invalidate();
			toast.success(`DTE ${payload.dte_number} cargado`);
		}
	});
}

export function useRemoveExitOrderDte() {
	const invalidate = useInvalidate();

	return useMutation<void, ExitOrderRejectedError, { id: number; dteId: number }>({
		mutationFn: ({ id, dteId }) => exitOrderRepository.removeDte(id, dteId),
		onSuccess: () => {
			invalidate();
			toast.success('DTE quitado');
		},
		onError: (error) => toast.error(error.firstReason ?? 'No se pudo quitar el DTE')
	});
}

/**
 * The death of an animal still pending in an order (01 §5.1): it leaves the roll and goes to the
 * death batch in one step. The 422 goes to the death dialog.
 */
export function useRegisterDeathOnExitLine() {
	const invalidate = useInvalidate();

	return useMutation<
		ExitOrder,
		ExitOrderRejectedError,
		{ id: number; caravanId: number; payload: ExitLineDeathPayload }
	>({
		mutationFn: ({ id, caravanId, payload }) => exitOrderRepository.registerDeath(id, caravanId, payload),
		onSuccess: (order) => {
			invalidate(true);
			toast.success(
				order.status === 'CLOSED_INCOMPLETE'
					? `Muerte registrada. La orden ${order.code} se cerró: no le quedan pendientes`
					: 'Muerte registrada: el animal salió de la orden'
			);
		}
	});
}
