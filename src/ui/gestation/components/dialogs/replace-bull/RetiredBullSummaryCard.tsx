import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  Chip,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';

interface RetiredBullSummaryCardProps {
  bull: Caravan;
  originalDonorBatchName?: string | null;
}

export const RetiredBullSummaryCard: React.FC<RetiredBullSummaryCardProps> = ({
  bull,
  originalDonorBatchName,
}) => {

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: '8px',
        border: 1,
        borderColor: 'warning.light',
        bgcolor: 'tone.attention.soft',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '8px',
              bgcolor: 'warning.main',
              color: 'warning.contrastText',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FuseSvgIcon size={22}>heroicons-outline:exclamation-triangle</FuseSvgIcon>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, }}>
              Reproductor a Sustituir (Saliente)
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}>
              #{bull.identification}
            </Typography>
          </Box>
        </Stack>
        <Chip
          label="En Servicio Activo"
          size="small"
          color="warning"
          variant="filled"
          sx={{ fontWeight: 600, fontSize: 'min' }}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr' },
          gap: 1.5,
          pt: 1,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <Box>
          <Typography variant="caption" color="text.secondary">
            Raza / Categoría
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {bull.breed || 'Angus'} • {bull.category_name || bull.category || 'Toro'}
          </Typography>
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary">
            Peso Vivo Registrado
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {bull.current_weight ? `${bull.current_weight} kg` : '—'}
          </Typography>
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary">
            Vino de
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
            {originalDonorBatchName || 'Sin registro'}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default RetiredBullSummaryCard;
