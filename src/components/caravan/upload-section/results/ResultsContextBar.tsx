import { Box, Typography, Stack, Chip, alpha } from '@mui/material';
import { 
  Inventory2Outlined as BatchIcon, 
  CheckCircleOutline as SuccessIcon, 
  AddCircleOutline as NewIcon, 
  HelpOutline as UnknownIcon,
  AssignmentOutlined as OrderIcon
} from '@mui/icons-material';
import { DocumentContext } from '../types';

interface ResultsContextBarProps {
  context?: DocumentContext;
}

export const ResultsContextBar = ({ context }: ResultsContextBarProps) => {
  if (!context) return null;

  return (
    <Box sx={{ px: 3, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', bgcolor: (theme) => alpha(theme.palette.action.hover, 0.03) }}>
      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.disabled', mr: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <BatchIcon sx={{ fontSize: 16 }} />
          Contexto:
        </Typography>

        {/* CUIT / Provider */}
        <Chip
          icon={context.provider_id ? <SuccessIcon sx={{ fontSize: '14px !important' }} /> : <UnknownIcon sx={{ fontSize: '14px !important' }} />}
          label={
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, opacity: 0.7 }}>CUIT:</Typography>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>{context.cuit || 'N/A'}</Typography>
            </Box>
          }
          sx={{
            borderRadius: '6px',
            height: 28,
            border: 'none',
            bgcolor: context.provider_id ? 'tone.progress.soft' : 'tone.neutral.soft',
            color: context.provider_id ? 'tone.progress.main' : 'tone.neutral.main',
            '& .MuiChip-icon': { color: 'inherit' }
          }}
        />

        {/* RENSPA / Farm */}
        <Chip
          icon={context.farm_id ? <SuccessIcon sx={{ fontSize: '14px !important' }} /> : <UnknownIcon sx={{ fontSize: '14px !important' }} />}
          label={
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, opacity: 0.7 }}>RENSPA:</Typography>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>{context.renspa || 'N/A'}</Typography>
            </Box>
          }
          sx={{
            borderRadius: '6px',
            height: 28,
            border: 'none',
            bgcolor: context.farm_id ? 'tone.progress.soft' : 'tone.neutral.soft',
            color: context.farm_id ? 'tone.progress.main' : 'tone.neutral.main',
            '& .MuiChip-icon': { color: 'inherit' }
          }}
        />

        {/* Lote / Batch */}
        <Chip
          icon={context.batch_id ? <SuccessIcon sx={{ fontSize: '14px !important' }} /> : <NewIcon sx={{ fontSize: '14px !important' }} />}
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 600, opacity: 0.7 }}>Lote:</Typography>
                <Typography variant="caption" sx={{ fontWeight: 600 }}>{context.lote || 'Sin nombre'}</Typography>
              </Box>
              <Typography variant="caption" sx={{ 
                fontSize: 'min', 
                fontWeight: 600,
                color: context.batch_id ? 'tone.progress.main' : 'tone.attention.main',
                px: 0.6,
                borderRadius: '4px'
              }}>
                {context.batch_id ? '✓' : 'Nuevo'}
              </Typography>
            </Box>
          }
          sx={{
            borderRadius: '6px',
            height: 28,
            border: 'none',
            bgcolor: context.batch_id ? 'tone.progress.soft' : 'tone.attention.soft',
            color: context.batch_id ? 'tone.progress.main' : 'tone.attention.main',
            '& .MuiChip-icon': { color: 'inherit' }
          }}
        />

        {/* Service Order */}
        {context.service_order_code && (
          <Chip
            icon={context.service_order_id ? <SuccessIcon sx={{ fontSize: '14px !important' }} /> : <UnknownIcon sx={{ fontSize: '14px !important' }} />}
            label={
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 600, opacity: 0.7 }}>Orden:</Typography>
                <Typography variant="caption" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{context.service_order_code}</Typography>
              </Box>
            }
            sx={{
              borderRadius: '6px',
              height: 28,
              border: 'none',
              bgcolor: context.service_order_id ? 'tone.done.soft' : 'tone.neutral.soft',
              color: context.service_order_id ? 'tone.done.main' : 'tone.neutral.main',
              '& .MuiChip-icon': { color: 'inherit' }
            }}
          />
        )}
      </Stack>
    </Box>
  );
};

