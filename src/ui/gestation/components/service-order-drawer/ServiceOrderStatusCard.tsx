import React from 'react';
import { Paper, Box, Typography } from '@mui/material';
import StatusTag from '@/components/status-tag/StatusTag';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { Batch } from '@/core/batches/domain/entities/Batch';
import { getServiceOrderPhase } from '../../utils/serviceOrderPhase';

interface ServiceOrderStatusCardProps {
  order: ServiceOrder | null;
  batch: Batch | null;
}

export const ServiceOrderStatusCard: React.FC<ServiceOrderStatusCardProps> = ({
  order,
  batch,
}) => {
  const phase = order ? getServiceOrderPhase(order) : null;

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 3,
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: (theme) => theme.palette.background.paper,
        }}
      >
        <Box>
          <Typography color="text.secondary" sx={{ fontSize: 'support' }}>
            {order ? 'Estado de la Orden' : 'Estado del Servicio'}
          </Typography>
          <Typography variant="h6" component="p">
            {phase
              ? phase.label
              : batch?.isActive()
              ? 'En Servicio Activo'
              : 'Lote Concluido'}
          </Typography>
          {phase?.detail && (
            <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
              {phase.detail}
            </Typography>
          )}
        </Box>
        <StatusTag tone={phase?.tone ?? (batch?.isActive() ? 'done' : 'neutral')}>
          {phase?.label ?? (batch?.isActive() ? 'Activo en Potrero' : 'Inactivo')}
        </StatusTag>
      </Paper>

      {!order && (
        <Paper
          variant="outlined"
          sx={{
            p: 1.75,
            mb: 3,
            borderRadius: '8px',
            bgcolor: 'action.hover',
            borderLeft: (theme) => `4px solid ${theme.palette.info.main}`,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.5,
          }}
        >
          <FuseSvgIcon size={20} color="info" sx={{ mt: 0.25 }}>
            heroicons-outline:information-circle
          </FuseSvgIcon>
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', color: 'text.primary' }}>
              Lote sin Orden de Servicio Formal
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: 'min' }}>
              Este lote agrupa los vientres y toros físicamente en potrero. Puedes formalizar la orden operativa desde el módulo de Órdenes.
            </Typography>
          </Box>
        </Paper>
      )}
    </>
  );
};

export default ServiceOrderStatusCard;
