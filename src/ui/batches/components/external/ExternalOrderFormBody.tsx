import React from 'react';
import { Alert, Box, Chip, Stack, Typography } from '@mui/material';
import ExternalBatchSection from './ExternalBatchSection';
import ExternalOriginSection from './ExternalOriginSection';
import ExternalPurchaseSection from './ExternalPurchaseSection';
import ExternalTroopSection from './ExternalTroopSection';
import ExternalWeightsHealthSection from './ExternalWeightsHealthSection';
import ExternalDestinationSection from './destination/ExternalDestinationSection';
import OpenPurchaseNotice, { type TripChoice } from './OpenPurchaseNotice';
import { useNextEntryOrderNumber } from '@/features/entry-orders/hooks/useEntryOrders';
import type { ExternalBatchForm } from './externalFormParts';

interface ExternalOrderFormBodyProps {
  form: ExternalBatchForm;
  open: boolean;
  /** "Registrar ingreso": the animals are received with this same form. */
  atReception: boolean;
  /** The number and code an existing draft already has; a new order previews the next number. */
  orderNumber?: number;
  orderCode?: string;
  /** What happens with the order once saved, told at the top like the detail's notice. */
  notice: string;
  /** "Registrar ingreso": the provider's purchase waiting for livestock takes this truck as a trip. */
  onTrip?: (choice: TripChoice) => void;
}

/**
 * The purchase laid out like the order's detail, so what is typed sits where the saved order will
 * show it: a document header (code, status, number) and its notice, then "Compra", the troop one
 * card per category, weight and destination side by side, and the remarks.
 */
export const ExternalOrderFormBody: React.FC<ExternalOrderFormBodyProps> = ({ form, open, atReception, orderNumber, orderCode, notice, onTrip }) => {
  const { data: nextNumber } = useNextEntryOrderNumber(open && orderNumber == null);
  const number = orderNumber ?? nextNumber;
  const status = orderCode ? 'Borrador' : atReception ? 'Registro de ingreso' : 'Nueva · sin confirmar';

  return (
    <Stack spacing={3.5} sx={{ maxWidth: 1040, mx: 'auto', width: '100%' }}>
      <Stack spacing={1.75}>
        <Stack spacing={0.5}>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography sx={{ fontFamily: orderCode ? 'monospace' : undefined, fontSize: '1.25rem', fontWeight: 700, color: 'text.primary' }}>
              {orderCode ?? (number != null ? `Orden N° ${number}` : 'Orden nueva')}
            </Typography>
            <Chip
              label={status}
              size="small"
              variant="outlined"
              sx={{ height: 22, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.03em', textTransform: 'uppercase', borderRadius: '4px' }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
            {orderNumber != null ? `N° ${orderNumber}` : 'El código de la orden se asigna al guardar; el número puede cambiar si otra se guarda antes.'}
          </Typography>
        </Stack>
        <Alert severity="info" sx={{ py: 0.5, fontSize: '0.82rem' }}>
          {notice}
        </Alert>
      </Stack>

      <ExternalOriginSection form={form} />
      {atReception && onTrip && <OpenPurchaseNotice providerId={form.watch('provider_id') as number | undefined} onTrip={onTrip} />}
      <ExternalTroopSection form={form} />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 2.5, alignItems: 'stretch' }}>
        <ExternalWeightsHealthSection form={form} />
        <ExternalDestinationSection form={form} atReception={atReception}>
          <ExternalBatchSection form={form} open={open} orderNumber={orderNumber} orderCode={orderCode} />
        </ExternalDestinationSection>
      </Box>

      <ExternalPurchaseSection form={form} />
    </Stack>
  );
};

export default ExternalOrderFormBody;
