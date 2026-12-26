import type { ITransferOrderRepository } from '@/core/transfer-orders/domain/repositories/ITransferOrderRepository';
import { ApiTransferOrderRepository } from '@/core/transfer-orders/infrastructure/repositories/ApiTransferOrderRepository';

/** The one place that says where transfers are written: the hooks only know the contract. */
export const transferOrderRepository: ITransferOrderRepository = new ApiTransferOrderRepository();
