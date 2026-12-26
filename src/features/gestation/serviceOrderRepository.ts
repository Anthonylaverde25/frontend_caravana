import type { IServiceOrderRepository } from '@/core/service-orders/domain/repositories/IServiceOrderRepository';
import { ApiServiceOrderRepository } from '@/core/service-orders/infrastructure/repositories/ApiServiceOrderRepository';

/** The one place that says where a service starts and changes: the hooks only know the contract. */
export const serviceOrderRepository: IServiceOrderRepository = new ApiServiceOrderRepository();
