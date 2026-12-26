import type { IBirthOrderRepository } from '@/core/birth-orders/domain/repositories/IBirthOrderRepository';
import { ApiBirthOrderRepository } from '@/core/birth-orders/infrastructure/repositories/ApiBirthOrderRepository';

/** The one place that says where birth orders are written: the hooks only know the contract. */
export const birthOrderRepository: IBirthOrderRepository = new ApiBirthOrderRepository();
