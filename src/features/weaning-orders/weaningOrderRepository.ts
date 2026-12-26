import type { IWeaningOrderRepository } from '@/core/weaning-orders/domain/repositories/IWeaningOrderRepository';
import { ApiWeaningOrderRepository } from '@/core/weaning-orders/infrastructure/repositories/ApiWeaningOrderRepository';

/** The one place that says where weanings are written: the hooks only know the contract. */
export const weaningOrderRepository: IWeaningOrderRepository = new ApiWeaningOrderRepository();
