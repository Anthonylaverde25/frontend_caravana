import type { BirthOrder, BirthResult } from '@/core/birth-orders/domain/entities/BirthOrder';
import type { WeaningResult } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import axiosInstance from '@/utils/axios';
import type { SheetHeaderError, SheetRowErrors } from '../../domain/entities/SheetRefusal';
import type { Lser01SuccessResult } from '../../domain/entities/TroopSheet';
import { SheetNotSavedError } from '../../domain/errors/SheetErrors';
import type { IScannedSheetRepository } from '../../domain/repositories/IScannedSheetRepository';

interface FailedRequest {
	message?: string;
	response?: {
		status?: number;
		data?: {
			message?: string;
			header_errors?: SheetHeaderError[];
			row_errors?: SheetRowErrors[];
			/** Laravel FormRequest: the fields whose shape is wrong. */
			errors?: Record<string, string[]>;
		};
	};
}

function notSaved(error: unknown): SheetNotSavedError {
	const { message, response } = (error ?? {}) as FailedRequest;
	const data = response?.data ?? {};
	const refusal =
		response?.status === 422
			? {
					message: data.message ?? null,
					headerErrors: data.header_errors ?? [],
					rowErrors: data.row_errors ?? [],
					fieldErrors: data.errors ?? null
				}
			: null;

	return new SheetNotSavedError(data.message || message || '', refusal);
}

async function send<T>(path: string, sheet: object): Promise<T> {
	try {
		const response = await axiosInstance.post<{ data: T }>(`/work-templates/${path}`, sheet);

		return response.data.data;
	} catch (error) {
		throw notSaved(error);
	}
}

export class ApiScannedSheetRepository implements IScannedSheetRepository {
	confirmDest01: IScannedSheetRepository['confirmDest01'] = (sheet) => send<WeaningResult>('dest-01/process', sheet);

	confirmPar01: IScannedSheetRepository['confirmPar01'] = (sheet) => send<BirthResult>('par-01/process', sheet);

	obtainPar01Order: IScannedSheetRepository['obtainPar01Order'] = (sheet) => send<BirthOrder>('par-01/order', sheet);

	confirmLser01: IScannedSheetRepository['confirmLser01'] = (sheet) =>
		send<Lser01SuccessResult>('lser-01/process', sheet);

	confirmIng01: IScannedSheetRepository['confirmIng01'] = (sheet) => send('ing-01/process', sheet);

	confirmTor01: IScannedSheetRepository['confirmTor01'] = (sheet) => send('tor-01/process', sheet);
}
