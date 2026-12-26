import React, { useEffect, useMemo, useState } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import {
  useExecuteTransferOrder,
  type ExecuteTransferOrderBody
} from '@/features/transfer-orders/hooks/useTransferOrderMutations';
import type { TransferOrder, TransferRowError } from '@/features/transfer-orders/types';
import type { TransferableCaravan } from '@/ui/activities/components/transfer/transferMath';
import { animalLabel } from '@/core/caravans/domain/services/animalLabel';
import { withWeaningAnswer } from '@/core/transfer-orders/application/withWeaningAnswer';
import { useSeparationWeaning } from '@/ui/weaning-orders/components/separation/useSeparationWeaning';
import ExecuteTransferOrderDialog from './ExecuteTransferOrderDialog';

interface ExecuteTransferOrderContainerProps {
  open: boolean;
  order: TransferOrder;
  onClose: () => void;
  onExecuted: () => void;
}

/** The refused rows of a 422, by caravan id; null when the failure was not about rows. */
const refusedRows = (error: unknown, caravans: TransferableCaravan[]): Record<number, string> | null => {
  const rows = (error as { response?: { data?: { row_errors?: TransferRowError[] } } })?.response?.data?.row_errors;

  if (!rows?.length) return null;

  const idByTag = new Map(caravans.map((c) => [animalLabel(c), c.id]));
  const result: Record<number, string> = {};

  rows.forEach((row) => {
    const id = idByTag.get(row.caravana);

    if (id != null) result[id] = row.errors.map((e) => e.message).join(' · ');
  });

  return Object.keys(result).length > 0 ? result : null;
};

/**
 * "Ejecutar orden" from the order's drawer: brings what the dialog needs (the animals still in the
 * source batch, the destination activity) and executes. A refusal by row stays on the dialog, on
 * the animal it is about; parting mothers from their calves asks the kind of weaning and retries.
 */
export const ExecuteTransferOrderContainer: React.FC<ExecuteTransferOrderContainerProps> = ({
  open,
  order,
  onClose,
  onExecuted
}) => {
  const { activeCompanyId } = useCompany();
  const { data: caravans = [] } = useCaravans(open ? activeCompanyId : null, 'own');
  const { data: activities = [] } = useActivities(activeCompanyId);
  const execute = useExecuteTransferOrder();
  const askWeaning = useSeparationWeaning();
  const [rowErrors, setRowErrors] = useState<Record<number, string> | undefined>(undefined);

  useEffect(() => {
    if (open) setRowErrors(undefined);
  }, [open, order.id]);

  const batchCaravans = useMemo(
    () =>
      (caravans as unknown as TransferableCaravan[]).filter((caravan) => caravan.batch_id === order.source_batch.id),
    [caravans, order.source_batch.id]
  );
  const destinationActivityCode = activities.find((a) => a.id === order.destination_activity.id)?.code ?? null;

  const run = async (body: ExecuteTransferOrderBody) => {
    setRowErrors(undefined);

    try {
      await withWeaningAnswer(
        (weaningType) =>
          execute.mutateAsync({ id: order.id, body: weaningType ? { ...body, weaning_type: weaningType } : body }),
        askWeaning
      );
      onExecuted();
    } catch (error) {
      const refused = refusedRows(error, batchCaravans);

      if (refused) setRowErrors(refused);
    }
  };

  return (
    <ExecuteTransferOrderDialog
      open={open}
      order={order}
      caravans={batchCaravans}
      destinationActivityCode={destinationActivityCode}
      isPending={execute.isPending}
      rowErrors={rowErrors}
      onClose={onClose}
      onConfirm={run}
    />
  );
};

export default ExecuteTransferOrderContainer;
