import React, { useState } from 'react';
import { TextField } from '@mui/material';
import { toast } from 'sonner';
import { usePurchaseDestinationBatches } from '@/features/batches/hooks/usePurchaseDestinationBatches';
import { useRedistributeEntryOrder } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import { EntryOrder, entryOrderApiError, entryOrderErrorMessage } from '@/features/entry-orders/types';
import DistributeDestinationsDialog from '@/ui/batches/components/external/destination/DistributeDestinationsDialog';
import { needsTransitBatch } from '@/core/entry-orders/domain/rules/destinationCoverage';
import { filledSx } from '@/ui/batches/components/external/externalFormParts';
import { sameRules } from '@/core/entry-orders/domain/rules/planDeviation';
import { batchNamesOfOrder, linesOfOrder, rulesOfOrder } from '@/core/entry-orders/domain/rules/orderDistribution';

interface OrderDistributionDialogProps {
  order: EntryOrder;
  open: boolean;
  onClose: () => void;
}

/**
 * "Editar distribución" of an order in course: where its animals go from now on. What was already
 * received stays where it is. What is left without a destination goes to a transit batch: it may be
 * named here, and otherwise the reception that needs it names it after the order.
 */
export const OrderDistributionDialog: React.FC<OrderDistributionDialogProps> = ({ order, open, onClose }) => {
  const { batches } = usePurchaseDestinationBatches();
  const redistribute = useRedistributeEntryOrder();
  const [transitName, setTransitName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  // A confirmed purchase that changes its plan leaves a deviation: it may say why.
  const asksReason = (rules: ReturnType<typeof rulesOfOrder>) => order.status !== 'DRAFT' && !sameRules(rules, rulesOfOrder(order));
  const lines = linesOfOrder(order);
  const asksName = (rules: ReturnType<typeof rulesOfOrder>) =>
    order.batch == null && needsTransitBatch(lines, order.sex_composition, rules);

  return (
    <DistributeDestinationsDialog
      open={open}
      lines={lines}
      composition={order.sex_composition}
      rules={rulesOfOrder(order)}
      batches={batches}
      batchNames={batchNamesOfOrder(order)}
      note={
        order.status === 'DRAFT'
          ? undefined
          : 'Rige para lo que se reciba desde ahora: lo ya recibido no se mueve (para eso está la transferencia).'
      }
      applyLabel="Guardar distribución"
      isPending={redistribute.isPending}
      footer={(rules) => (
        <>
          {asksReason(rules) && (
            <TextField
              label="Motivo del cambio (opcional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              variant="filled"
              fullWidth
              inputProps={{ maxLength: 255 }}
              helperText="Queda registrado como desvío del plan, para revisar."
              sx={filledSx}
            />
          )}
          {asksName(rules) && (
            <TextField
              label="Nombre del lote de tránsito (opcional)"
              value={transitName}
              onChange={(e) => setTransitName(e.target.value)}
              variant="filled"
              fullWidth
              error={!!nameError}
              helperText={nameError ?? `Recibe lo que queda sin destino. Vacío: se llama «Tránsito ${order.code}» al recibir.`}
              sx={filledSx}
            />
          )}
        </>
      )}
      onClose={onClose}
      onApply={(rules) => {
        setNameError(null);
        redistribute.mutate(
          { id: order.id, payload: { destinations: rules, transit_batch_name: transitName.trim() || null, reason: reason.trim() || null } },
          {
            onSuccess: () => {
              setReason('');
              onClose();
            },
            onError: (error) => {
              const body = entryOrderApiError(error);

              if (body?.field === 'transit_batch_name') setNameError(body.message ?? null);
              else toast.error(entryOrderErrorMessage(error, 'No se pudo guardar la distribución'));
            }
          }
        );
      }}
    />
  );
};

export default OrderDistributionDialog;
