import type { ITactoRepository } from '@/core/service-orders/domain/repositories/ITactoRepository';
import { ApiTactoRepository } from '@/core/service-orders/infrastructure/repositories/ApiTactoRepository';

/** The one place that says where the tacto is saved: the hooks only know the contract. */
export const tactoRepository: ITactoRepository = new ApiTactoRepository();
