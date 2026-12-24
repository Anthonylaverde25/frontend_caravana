import type { ComponentProps } from 'react';
import { Box, Typography } from '@mui/material';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { getServiceOrderPhase } from '../../../utils/serviceOrderPhase';
import { isQueueOrder } from '../../../utils/servicesQueue';
import ServicesNextStepActions, { type QueueOrderHandlers } from './ServicesNextStepActions';

interface ServicesDrawerNextStepProps extends QueueOrderHandlers {
  order: ServiceOrder | null;
  batchName: string;
  caravans: ComponentProps<typeof ServicesNextStepActions>['caravans'];
  isApproving: boolean;
}

/** "Próximo paso" at the top of the order detail: the same button and menu as its queue row. */
export default function ServicesDrawerNextStep({ order, ...props }: ServicesDrawerNextStepProps) {
  if (!order || !isQueueOrder(order)) return null;
  const phase = getServiceOrderPhase(order);

  return (
    <Box
      sx={{
        mb: 2.5,
        p: 2,
        border: 1,
        borderColor: 'divider',
        borderRadius: '8px',
        bgcolor: 'primary.soft',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.25,
      }}
    >
      <Typography sx={{ fontSize: 'support', fontWeight: 600, color: 'primary.main' }}>
        Próximo paso
      </Typography>
      <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
        {phase.label}
        {phase.detail ? ` · ${phase.detail}` : ''}
      </Typography>
      <ServicesNextStepActions order={order} variant="panel" {...props} />
    </Box>
  );
}
