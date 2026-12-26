import type { IServiceOrderClosingRepository } from '@/core/service-orders/domain/repositories/IServiceOrderClosingRepository';
import { ApiServiceOrderClosingRepository } from '@/core/service-orders/infrastructure/repositories/ApiServiceOrderClosingRepository';

/** The one place that says where an order is closed: the hooks only know the contract. */
export const closingRepository: IServiceOrderClosingRepository = new ApiServiceOrderClosingRepository();
