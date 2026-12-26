import type { BirthOrder, BirthResult } from '@/core/birth-orders/domain/entities/BirthOrder';
import type { TransferOrder } from '@/core/transfer-orders/domain/entities/TransferOrder';
import { MotherCalfSeparationError } from '@/core/transfer-orders/domain/errors/TransferErrors';
import { tellingSeparation } from '@/core/transfer-orders/infrastructure/tellingSeparation';
import type { WeaningResult } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import axiosInstance from '@/utils/axios';
import type { Cact01SourceResolution, Cact01SuccessResult } from '../../domain/entities/Cact01Sheet';
import type { SheetReading } from '../../domain/entities/SheetReading';
import type { SheetHeaderError, SheetRowErrors } from '../../domain/entities/SheetRefusal';
import type { Lser01SuccessResult } from '../../domain/entities/TroopSheet';
import { SheetNotReadError, SheetNotSavedError } from '../../domain/errors/SheetErrors';
import type { IScannedSheetRepository } from '../../domain/repositories/IScannedSheetRepository';
import { withWeaningType } from '../../domain/rules/cact01Sheet';

/** The AI may take minutes over a photo. */
const READING_TIMEOUT_MS = 210000;

interface FailedRequest {
	message?: string;
	response?: {
		status?: number;
		data?: {
			message?: string;
			/** The reading service names its own failures here. */
			error?: string;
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
	read: IScannedSheetRepository['read'] = async (photo) => {
		const form = new FormData();
		form.append('document', photo);

		try {
			const response = await axiosInstance.post<SheetReading>('/work-templates/identify', form, {
				headers: { 'Content-Type': 'multipart/form-data' },
				timeout: READING_TIMEOUT_MS
			});

			return response.data;
		} catch (error) {
			const { message, response } = (error ?? {}) as FailedRequest;

			throw new SheetNotReadError(response?.data?.message || message || response?.data?.error || '');
		}
	};

	resolveCact01Source: IScannedSheetRepository['resolveCact01Source'] = (sheet) =>
		send<Cact01SourceResolution>('cact-01/source-batch', sheet);

	confirmCact01: IScannedSheetRepository['confirmCact01'] = async (sheet, weaningType) => {
		try {
			const response = await tellingSeparation(() =>
				axiosInstance.post<{ data: Cact01SuccessResult }>(
					'/work-templates/cact-01/process',
					withWeaningType(sheet, weaningType)
				)
			);

			return response.data.data;
		} catch (error) {
			throw error instanceof MotherCalfSeparationError
				? new MotherCalfSeparationError(error.message, notSaved(error.refusal))
				: notSaved(error);
		}
	};

	obtainCact01Order: IScannedSheetRepository['obtainCact01Order'] = (sheet) =>
		send<TransferOrder>('cact-01/order', sheet);

	confirmDest01: IScannedSheetRepository['confirmDest01'] = (sheet) => send<WeaningResult>('dest-01/process', sheet);

	confirmPar01: IScannedSheetRepository['confirmPar01'] = (sheet) => send<BirthResult>('par-01/process', sheet);

	obtainPar01Order: IScannedSheetRepository['obtainPar01Order'] = (sheet) => send<BirthOrder>('par-01/order', sheet);

	confirmLser01: IScannedSheetRepository['confirmLser01'] = (sheet) =>
		send<Lser01SuccessResult>('lser-01/process', sheet);

	confirmIng01: IScannedSheetRepository['confirmIng01'] = (sheet) => send('ing-01/process', sheet);

	confirmTor01: IScannedSheetRepository['confirmTor01'] = (sheet) => send('tor-01/process', sheet);
}
