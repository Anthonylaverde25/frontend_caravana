import type { WeaningType } from '@/core/weaning-orders/domain/entities/WeaningType';
import axiosInstance from '@/utils/axios';
import type {
	EmitTransferOrderPayload,
	RegisterTransferPayload,
	RegisterTransferResult,
	TransferOrder,
	TransferRowError
} from '../../domain/entities/TransferOrder';
import { MotherCalfSeparationError, TransferRejectedError } from '../../domain/errors/TransferErrors';
import type { ITransferOrderRepository } from '../../domain/repositories/ITransferOrderRepository';
import { tellingSeparation } from '../tellingSeparation';

interface ApiErrorBody {
	message?: string;
	row_errors?: TransferRowError[];
	errors?: Record<string, string[]>;
}

export class ApiTransferOrderRepository implements ITransferOrderRepository {
	async register(movement: RegisterTransferPayload, weaningType?: WeaningType): Promise<RegisterTransferResult> {
		const payload = weaningType ? { ...movement, weaning_type: weaningType } : movement;

		try {
			const response = await tellingSeparation(() =>
				axiosInstance.post<RegisterTransferResult>('/transfer-orders/register', payload)
			);

			return response.data;
		} catch (error) {
			if (error instanceof MotherCalfSeparationError) throw error;

			throw refusalOf(
				error,
				movement.animals.map((animal) => animal.caravan_id)
			);
		}
	}

	async createAll(orders: EmitTransferOrderPayload[]): Promise<TransferOrder[]> {
		try {
			const response = await axiosInstance.post<{ orders: TransferOrder[] }>('/transfer-orders/batch', {
				orders
			});

			return response.data.orders;
		} catch (error) {
			throw refusalOf(error);
		}
	}
}

/**
 * The movement names its rows by tag; the validation of the request names them by their position in
 * what was sent, so it needs the ids that travelled.
 */
function refusalOf(error: unknown, sentIds: number[] = []): TransferRejectedError {
	const body = (error as { response?: { data?: ApiErrorBody } } | null)?.response?.data ?? {};
	const byTag: Record<string, string[]> = {};
	const byCaravan: Record<number, string[]> = {};

	body.row_errors?.forEach((row) => {
		byTag[row.caravana] = [...(byTag[row.caravana] ?? []), ...row.errors.map(({ message }) => message)];
	});
	Object.entries(body.errors ?? {}).forEach(([field, messages]) => {
		const id = sentIds[Number(/^animals\.(\d+)\./.exec(field)?.[1] ?? NaN)];

		if (id !== undefined) byCaravan[id] = [...(byCaravan[id] ?? []), ...messages];
	});

	return new TransferRejectedError(reasonOf(body), byTag, byCaravan);
}

function reasonOf({ row_errors, errors, message }: ApiErrorBody): string | null {
	const row = row_errors?.[0];

	if (row) return `${row.caravana}: ${row.errors[0]?.message ?? 'no se pudo registrar'}`;

	return (errors ? Object.values(errors)[0]?.[0] : message) ?? null;
}
