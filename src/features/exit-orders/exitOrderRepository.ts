import type { IExitOrderRepository } from '@/core/exit-orders/domain/repositories/IExitOrderRepository';
import { ApiExitOrderRepository } from '@/core/exit-orders/infrastructure/repositories/ApiExitOrderRepository';

/** The one place that says where a sale of livestock is kept: the hooks only know the contract. */
export const exitOrderRepository: IExitOrderRepository = new ApiExitOrderRepository();
