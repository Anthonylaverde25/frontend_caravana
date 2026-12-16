import { IBatchRepository } from '../../domain/repositories/IBatchRepository';
import { Batch, CreateBatchRequest } from '../../domain/entities/Batch';

export class CreateBatchUseCase {
  constructor(private batchRepository: IBatchRepository) {}

  async execute({ place, ...request }: CreateBatchRequest): Promise<Batch> {
    // Domain Validation
    const batchEntity = Batch.create({ is_active: true, ...request });

    return this.batchRepository.create(batchEntity, place);
  }
}
