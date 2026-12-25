import React from 'react';
import {
  Paper,
  Box,
  Stack,
  Typography,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ClinicalMetrics } from '@/core/pre-service/domain/BullClinicalHistory';

interface BullCeEvolutionCardProps {
  metrics: ClinicalMetrics;
}

export const BullCeEvolutionCard: React.FC<BullCeEvolutionCardProps> = ({ metrics }) => {

  const isCompliant = metrics.is_ce_compliant;
  const delta = metrics.ce_delta_cm;
  const isPositiveDelta = delta >= 0;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
        gap: { xs: 1, sm: 2 },
      }}
    >
      {/* 1. Scrotal Circumference Metric */}
      <Paper
        elevation={0}
        sx={{
          p: 2.25,
          borderRadius: '8px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
        }}
      >
        <Stack spacing={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', }}>
              Circunferencia Escrotal (CE)
            </Typography>
            <Box sx={{ color: isCompliant ? 'tone.done.main' : 'tone.danger.main' }}>
              <FuseSvgIcon size={20}>
                {isCompliant ? 'heroicons-outline:check-circle' : 'heroicons-outline:exclamation-circle'}
              </FuseSvgIcon>
            </Box>
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {metrics.latest_ce_cm !== null ? `${metrics.latest_ce_cm.toFixed(1)} cm` : 'Sin medir'}
          </Typography>

          <Typography variant="caption" sx={{ color: isCompliant ? 'tone.done.main' : 'tone.danger.main', fontWeight: 600 }}>
            {isCompliant ? '✓ Cumple umbral Carrillo (≥ 28.0 cm)' : '⚠️ Bajo umbral mínimo zootécnico'}
          </Typography>
        </Stack>
      </Paper>

      {/* 2. Development Delta Metric */}
      <Paper
        elevation={0}
        sx={{
          p: 2.25,
          borderRadius: '8px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
        }}
      >
        <Stack spacing={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', }}>
              Evolución Testicular
            </Typography>
            <Box sx={{ color: isPositiveDelta ? 'primary.main' : 'tone.attention.main' }}>
              <FuseSvgIcon size={20}>
                {isPositiveDelta ? 'heroicons-outline:arrow-trending-up' : 'heroicons-outline:arrow-trending-down'}
              </FuseSvgIcon>
            </Box>
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 600, color: isPositiveDelta ? 'primary.main' : 'tone.attention.main' }}>
            {isPositiveDelta ? `+${delta.toFixed(1)} cm` : `${delta.toFixed(1)} cm`}
          </Typography>

          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {metrics.oldest_ce_cm !== null ? `Registro inicial: ${metrics.oldest_ce_cm.toFixed(1)} cm` : 'Primer pesaje'}
          </Typography>
        </Stack>
      </Paper>

      {/* 3. Manga Evaluations Count */}
      <Paper
        elevation={0}
        sx={{
          p: 2.25,
          borderRadius: '8px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
        }}
      >
        <Stack spacing={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', }}>
              Pasadas por Manga
            </Typography>
            <Box sx={{ color: 'tone.done.main' }}>
              <FuseSvgIcon size={20}>heroicons-outline:queue-list</FuseSvgIcon>
            </Box>
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {metrics.evaluations_count}
          </Typography>

          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Evaluaciones andrológicas registradas
          </Typography>
        </Stack>
      </Paper>

      {/* 4. Biological Samples & Health Status */}
      <Paper
        elevation={0}
        sx={{
          p: 2.25,
          borderRadius: '8px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
        }}
      >
        <Stack spacing={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', }}>
              Muestreos &amp; Sanidad
            </Typography>
            <Box sx={{ color: metrics.active_diagnoses_count > 0 ? 'tone.danger.main' : 'tone.done.main' }}>
              <FuseSvgIcon size={20}>heroicons-outline:beaker</FuseSvgIcon>
            </Box>
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {metrics.lab_samples_count}
          </Typography>

          <Typography variant="caption" sx={{ color: metrics.active_diagnoses_count > 0 ? 'tone.danger.main' : 'tone.done.main', fontWeight: 600 }}>
            {metrics.active_diagnoses_count > 0
              ? `${metrics.active_diagnoses_count} afección activa`
              : '✓ Sin afecciones activas'}
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
};

export default BullCeEvolutionCard;
