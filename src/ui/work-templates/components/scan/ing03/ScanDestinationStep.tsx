import React, { useEffect } from 'react';
import { Paper, Typography } from '@mui/material';
import type { EntryOrder, EntryOrderDte, EntryOrderReceiptSheet } from '@/features/entry-orders/types';
import type { DestinationRule } from '@/ui/batches/components/external/destination/coverage';
import ReceptionDestinationBlock from '@/ui/entry-orders/components/reception/ReceptionDestinationBlock';
import { useReceptionDestination } from '@/ui/entry-orders/components/reception/useReceptionDestination';

/** Where the troop of a scanned sheet goes, as decided in the review. */
export interface ScanDestination {
  /** Empty: the transit batch of the order, as the sheet printed. */
  rules: DestinationRule[];
  /** "Invernada Corral", "2 lotes por sexo", "Tránsito EN-… (tránsito)". */
  summary: string;
}

/**
 * The review decides where the troop goes only when nobody did before: the order was confirmed
 * without a destination ("Definir al recibir"), its sheet receives head in transit (it neither
 * identifies head already received nor brings a LOTE column) and its DTE has not been received.
 */
export const scanDecidesDestination = (
  order: EntryOrder | null | undefined,
  sheet: Pick<EntryOrderReceiptSheet, 'destination_mode'> | null | undefined,
  dte: EntryOrderDte | null | undefined
): boolean =>
  order != null &&
  order.destinations.length === 0 &&
  sheet?.destination_mode === 'RULE' &&
  dte != null &&
  dte.pending_count > 0 &&
  dte.uncaravaned_count === 0;

interface ScanDestinationStepProps {
  order: EntryOrder;
  dte: EntryOrderDte;
  onChange: (destination: ScanDestination) => void;
}

/**
 * "Destino" in the review of a scanned ING-03 printed with "→ Tránsito": the same block as "Recibir
 * y registrar caravanas" — "Lote único" (empty: the transit batch, as printed), or by sex, category
 * or breed when the troop allows it —, without "Por animal": the paper has no lot per line. What is
 * chosen becomes the order's destination, like any reception of an order without one.
 */
export const ScanDestinationStep: React.FC<ScanDestinationStepProps> = ({ order, dte, onChange }) => {
  const destination = useReceptionDestination(order, dte, false);
  const { rules, summary, choice, setChoice } = destination;

  // The paper has no lot per line: "Por animal" is never the choice here.
  useEffect(() => {
    if (choice === 'BY_ANIMAL') setChoice('SINGLE');
  }, [choice, setChoice]);

  useEffect(() => {
    onChange({ rules, summary });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rules, summary]);

  return (
    <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: '6px' }}>
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: 'support', mb: 1.25 }}>
        La orden no tiene destino y la hoja se imprimió con tránsito. Elegí adónde va la tropa, o dejala en tránsito (sin lote). Lo que elijas
        queda como destino de la orden.
      </Typography>
      <ReceptionDestinationBlock order={order} destination={destination} allowByAnimal={false} />
    </Paper>
  );
};

export default ScanDestinationStep;
