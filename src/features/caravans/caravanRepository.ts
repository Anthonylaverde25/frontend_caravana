import type { ICaravanRepository } from '@/core/caravans/domain/repositories/ICaravanRepository';
import { ApiCaravanRepository } from '@/core/caravans/infrastructure/repositories/ApiCaravanRepository';

export const caravanRepository: ICaravanRepository = new ApiCaravanRepository();
