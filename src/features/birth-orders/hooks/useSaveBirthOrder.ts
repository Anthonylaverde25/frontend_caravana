import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
	type SaveBirthOrderInput,
	SaveBirthOrderUseCase,
	type SavingStep
} from '@/core/birth-orders/application/use-cases/SaveBirthOrderUseCase';
import type { BirthOrder } from '@/core/birth-orders/domain/entities/BirthOrder';
import { BirthOrderRejectedError } from '@/core/birth-orders/domain/errors/BirthOrderErrors';
import { birthOrderRepository } from '../birthOrderRepository';
import { birthOrderErrorMessage } from '../types';
import { useInvalidateBirthOrders } from './useBirthOrderMutations';

const saveOrder = new SaveBirthOrderUseCase(birthOrderRepository);

/** What is said when the server gave no reason. */
const FAILED: Record<SavingStep, string> = {
	create: 'No se pudo crear la orden de parición',
	update: 'No se pudo guardar el borrador',
	issue: 'No se pudo emitir la orden'
};

const savedText = (step: SavingStep, { code, status }: BirthOrder): string => {
	if (step === 'update') return `Borrador ${code} actualizado`;

	return step === 'create' && status === 'DRAFT' ? `Borrador ${code} guardado` : `Orden ${code} emitida`;
};

/** "Guardar borrador", "Crear y emitir", "Guardar cambios" and "Guardar y emitir". */
export function useSaveBirthOrder() {
	const invalidate = useInvalidateBirthOrders();

	return useMutation({
		mutationFn: (input: Omit<SaveBirthOrderInput, 'onSaved'>) =>
			saveOrder.execute({
				...input,
				onSaved: (step, order) => {
					invalidate();
					toast.success(savedText(step, order));
				}
			}),
		onError: (error) => {
			const step = error instanceof BirthOrderRejectedError ? (error.attempt as SavingStep) : 'create';
			toast.error(birthOrderErrorMessage(error, FAILED[step]));
		}
	});
}
