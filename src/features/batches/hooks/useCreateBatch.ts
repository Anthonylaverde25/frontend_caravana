import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiBatchRepository } from '@/core/batches/infrastructure/repositories/ApiBatchRepository';
import { CreateBatchUseCase } from '@/core/batches/application/use-cases/CreateBatchUseCase';
import { CreateBatchRequest } from '@/core/batches/domain/entities/Batch';

const batchRepository = new ApiBatchRepository();
const createBatchUseCase = new CreateBatchUseCase(batchRepository);

export function useCreateBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateBatchRequest) => createBatchUseCase.execute(request),
    onSuccess: (_batch, request) => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });

      // Created in a paddock: its occupancy changes, and the service of the bulls there serves it.
      if (request.place) {
        queryClient.invalidateQueries({ queryKey: ['paddocks'] });
        queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      }
    },
  });
}
