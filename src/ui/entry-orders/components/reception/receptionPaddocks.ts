import type { ReceptionDestination } from './useReceptionDestination';

/** The own batches this reception fills: by animal, the batches chosen; otherwise the distribution's. */
export const receptionDestinationBatchIds = (destination: ReceptionDestination): number[] =>
  [
    ...new Set(
      (destination.byAnimal ? destination.lots : destination.rules.map((r) => r.destination_batch_id)).filter(
        (id): id is number => typeof id === 'number' && id > 0
      )
    )
  ];
