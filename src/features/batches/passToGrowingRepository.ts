import type { IPassToGrowingRepository } from '@/core/batches/domain/repositories/IPassToGrowingRepository';
import { ApiPassToGrowingRepository } from '@/core/batches/infrastructure/repositories/ApiPassToGrowingRepository';

export const passToGrowingRepository: IPassToGrowingRepository = new ApiPassToGrowingRepository();
