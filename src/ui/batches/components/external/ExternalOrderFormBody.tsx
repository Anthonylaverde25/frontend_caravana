import React from 'react';
import { Box, Paper, Stack } from '@mui/material';
import ExternalBatchSection from './ExternalBatchSection';
import ExternalBreedsEditor from './ExternalBreedsEditor';
import ExternalOriginSection from './ExternalOriginSection';
import ExternalPurchaseSection from './ExternalPurchaseSection';
import ExternalTroopSection from './ExternalTroopSection';
import ExternalWeightsHealthSection from './ExternalWeightsHealthSection';
import ExternalDestinationSection from './destination/ExternalDestinationSection';
import type { ExternalBatchForm } from './externalFormParts';

interface ExternalOrderFormBodyProps {
  form: ExternalBatchForm;
  open: boolean;
  /** "Registrar ingreso": the animals are received with this same form. */
  atReception: boolean;
  /** The number an existing draft already has; a new order previews the next one. */
  orderNumber?: number;
  dteNote: string;
}

const cardSx = { p: { xs: 2, md: 3 }, borderRadius: '8px' } as const;

/**
 * The sections of the purchase on a full screen, in two columns on a wide screen: what was bought
 * (origin, troop, breeds) on the left, and where it goes and how it came (destination, transit
 * batch, weight and health, purchase) on the right. One column on a narrow one.
 */
export const ExternalOrderFormBody: React.FC<ExternalOrderFormBodyProps> = ({ form, open, atReception, orderNumber, dteNote }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(0, 1fr)' },
      gap: 2.5,
      alignItems: 'start',
      maxWidth: 1360,
      mx: 'auto',
      width: '100%'
    }}
  >
    <Paper variant="outlined" sx={cardSx}>
      <Stack spacing={3}>
        <ExternalOriginSection form={form} />
        <ExternalTroopSection form={form} />
        <ExternalBreedsEditor form={form} />
      </Stack>
    </Paper>

    <Paper variant="outlined" sx={cardSx}>
      <Stack spacing={3}>
        <Stack spacing={2.5}>
          <ExternalDestinationSection form={form} atReception={atReception} />
          <ExternalBatchSection form={form} open={open} orderNumber={orderNumber} dteNote={dteNote} />
        </Stack>
        <ExternalWeightsHealthSection form={form} />
        <ExternalPurchaseSection form={form} />
      </Stack>
    </Paper>
  </Box>
);

export default ExternalOrderFormBody;
