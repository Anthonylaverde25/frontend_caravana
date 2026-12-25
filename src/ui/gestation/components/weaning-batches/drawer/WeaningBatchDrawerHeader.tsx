import React from 'react';
import { Box, Typography, IconButton, Chip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Batch } from '@/core/batches/domain/entities/Batch';

interface WeaningBatchDrawerHeaderProps {
  batch: Batch | null;
  onClose: () => void;
}

export const WeaningBatchDrawerHeader: React.FC<WeaningBatchDrawerHeaderProps> = ({
  batch,
  onClose,
}) => {
  const isActive = batch?.isActive() ?? true;

  return (
    <Box
      sx={{
        p: 2.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '8px',
            bgcolor: 'primary.soft',
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <FuseSvgIcon size={20}>heroicons-outline:clock</FuseSvgIcon>
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" noWrap sx={{ fontSize: 'section', fontWeight: 600 }}>
              {batch?.name || 'Lote de Destete'}
            </Typography>
            <Chip
              label={isActive ? 'Activo' : 'Concluido'}
              size="small"
              sx={{
                height: 20,
                fontSize: 'min',
                fontWeight: 600,
                borderRadius: '4px',
                bgcolor: isActive ? 'tone.done.soft' : 'action.hover',
                color: isActive ? 'tone.done.main' : 'text.secondary',
              }}
            />
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            ID #{batch?.id ?? '-'} {batch?.farm_name ? `• ${batch.farm_name}` : ''}
          </Typography>
        </Box>
      </Box>

      <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
        <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
      </IconButton>
    </Box>
  );
};

export default WeaningBatchDrawerHeader;
