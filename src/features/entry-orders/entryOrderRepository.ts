import type { IEntryOrderRepository } from '@/core/entry-orders/domain/repositories/IEntryOrderRepository';
import { ApiEntryOrderRepository } from '@/core/entry-orders/infrastructure/repositories/ApiEntryOrderRepository';

/** The one place that says where the DTEs and their receptions are written: the hooks only know the contract. */
export const entryOrderRepository: IEntryOrderRepository = new ApiEntryOrderRepository();
