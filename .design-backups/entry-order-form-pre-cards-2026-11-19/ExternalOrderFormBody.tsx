import React from 'react';
import { Box } from '@mui/material';
import ExternalBatchSection from './ExternalBatchSection';
import ExternalOriginSection from './ExternalOriginSection';
import ExternalPurchaseSection from './ExternalPurchaseSection';
import ExternalTroopSection from './ExternalTroopSection';
import ExternalWeightsHealthSection from './ExternalWeightsHealthSection';
import ExternalDestinationSection from './destination/ExternalDestinationSection';
import { SECTION_COUNTER, type ExternalBatchForm } from './externalFormParts';

interface ExternalOrderFormBodyProps {
  form: ExternalBatchForm;
  open: boolean;
  /** "Registrar ingreso": the animals are received with this same form. */
  atReception: boolean;
  /** The number an existing draft already has; a new order previews the next one. */
  orderNumber?: number;
}

/**
 * The purchase on a white sheet: numbered sections in the order the operator knows them (origin,
 * troop with its breeds, weight, destination, notes), each with its title on the left and its
 * fields on the right.
 */
export const ExternalOrderFormBody: React.FC<ExternalOrderFormBodyProps> = ({ form, open, atReception, orderNumber }) => (
  <Box sx={{ maxWidth: 1120, mx: 'auto', width: '100%' }}>
    <Box sx={{ counterReset: SECTION_COUNTER, minWidth: 0 }}>
      <ExternalOriginSection form={form} />
      <ExternalTroopSection form={form} />
      <ExternalWeightsHealthSection form={form} />
      <ExternalDestinationSection form={form} atReception={atReception}>
        <ExternalBatchSection form={form} open={open} orderNumber={orderNumber} />
      </ExternalDestinationSection>
      <ExternalPurchaseSection form={form} />
    </Box>
  </Box>
);

export default ExternalOrderFormBody;
