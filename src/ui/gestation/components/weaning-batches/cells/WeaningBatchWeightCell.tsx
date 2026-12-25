import React from 'react';
import { TableCell, Stack, Box, Typography, Chip } from '@mui/material';
import { Batch } from '@/core/batches/domain/entities/Batch';

interface WeaningBatchWeightCellProps {
  batch: Batch;
  isDark: boolean;
  bodyCellStyle: Record<string, any>;
}

export const WeaningBatchWeightCell: React.FC<WeaningBatchWeightCellProps> = ({
  batch,
  bodyCellStyle,
}) => {
  const currentWeight = batch.current_weight ?? batch.weight;
  const hasWeight = currentWeight != null && currentWeight > 0;
  const minW = batch.min_weight;
  const maxW = batch.max_weight;

  // Zootechnical benchmark for weaning weight (Carrillo / rodeo de cría):
  // >= 170 kg: Óptimo
  // 150 - 169 kg: Bueno
  // < 150 kg: Bajo / Requiere suplementación
  const getBadgeConfig = (w: number) => {
    if (w >= 170) {
      return {
        label: 'Óptimo',
        color: 'tone.done.main',
        bg: 'tone.done.soft',
        border: 'tone.done.main',
      };
    }
    if (w >= 150) {
      return {
        label: 'Adecuado',
        color: 'tone.progress.main',
        bg: 'tone.progress.soft',
        border: 'tone.progress.main',
      };
    }
    return {
      label: 'Bajo',
      color: 'tone.attention.main',
      bg: 'tone.attention.soft',
      border: 'tone.attention.main',
    };
  };

  const badge = hasWeight ? getBadgeConfig(currentWeight!) : null;

  return (
    <TableCell sx={{ ...bodyCellStyle, minWidth: 155 }}>
      {hasWeight ? (
        <Stack direction="row" spacing={1} alignItems="center">
          <Box>
            <Typography sx={{ fontWeight: 600, fontSize: 'data', color: 'text.primary' }}>
              {currentWeight!.toFixed(1)} <Box component="span" sx={{ fontSize: 'min', fontWeight: 500, color: 'text.secondary' }}>kg</Box>
            </Typography>
            {(minW != null || maxW != null) && (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min', display: 'block' }}>
                Rango: {minW ?? '-'} a {maxW ?? '-'} kg
              </Typography>
            )}
          </Box>
          {badge && (
            <Chip
              label={badge.label}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: 'min',
                height: 19,
                borderRadius: '4px',
                bgcolor: badge.bg,
                color: badge.color,
                border: '1px solid',
                borderColor: badge.border,
              }}
            />
          )}
        </Stack>
      ) : (
        <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
          Sin pesaje
        </Typography>
      )}
    </TableCell>
  );
};

export default WeaningBatchWeightCell;
