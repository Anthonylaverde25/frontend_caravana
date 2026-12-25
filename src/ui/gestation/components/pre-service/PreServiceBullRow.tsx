import { useNavigate } from 'react-router';
import {
  TableRow,
  TableCell,
  Checkbox,
  Chip,
  Box,
  Stack,
  Typography,
  IconButton,
  Tooltip,
  alpha, useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import CaravanTagLink from 'src/components/caravan/CaravanTagLink';
import { BullHealthEvaluation, VeterinaryDiagnosis } from '@/core/pre-service/domain/BullHealthEvaluation';

interface PreServiceBullRowProps {
  bull: BullHealthEvaluation;
  index: number;
  isSelected: boolean;
  onToggleSelect: (caravanId: number) => void;
  /** Absent without health.evaluations.write: the row offers no evaluation. */
  onEvaluate?: (bull: BullHealthEvaluation) => void;
  onResolveDiagnosis?: (diag: VeterinaryDiagnosis) => void;
  onViewDiagnoses: (bull: BullHealthEvaluation) => void;
}

export const PreServiceBullRow: React.FC<PreServiceBullRowProps> = ({
  bull,
  index,
  isSelected,
  onToggleSelect,
  onEvaluate,
  onResolveDiagnosis,
  onViewDiagnoses,
}) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isEven = index % 2 === 1;

  const zebraBg = alpha(theme.palette.text.primary, 0.02);

  const bodyCellStyle = {
    px: 1.5,
    py: 1.25,
    borderRight: '1px solid',
    borderBottom: '1px solid',
    borderColor: 'divider',
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'APT':
        return (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={16}>heroicons-outline:check-circle</FuseSvgIcon>}
            label="Apto para Servicio"
            sx={{
              bgcolor: 'tone.done.soft',
              color: 'tone.done.main',
              fontWeight: 600,
              borderRadius: '6px',
            }}
          />
        );
      case 'IN_TREATMENT':
        return (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={16}>heroicons-outline:exclamation-circle</FuseSvgIcon>}
            label="En Tratamiento"
            sx={{
              bgcolor: 'tone.attention.soft',
              color: 'tone.attention.main',
              fontWeight: 600,
              borderRadius: '6px',
            }}
          />
        );
      case 'UNFIT':
        return (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={16}>heroicons-outline:x-circle</FuseSvgIcon>}
            label="Rechazo / Descarte"
            sx={{
              bgcolor: 'tone.danger.soft',
              color: 'tone.danger.main',
              fontWeight: 600,
              borderRadius: '6px',
            }}
          />
        );
      default:
        return (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={16}>heroicons-outline:clock</FuseSvgIcon>}
            label="Pendiente Examen"
            sx={{
              bgcolor: 'action.hover',
              color: 'text.secondary',
              fontWeight: 600,
              borderRadius: '6px',
            }}
          />
        );
    }
  };

  const hasDisqualifying = bull.active_diagnoses.some((d) => d.pathogen_is_disqualifying);
  const diagnosesCount = bull.active_diagnoses.length;

  return (
    <TableRow
      hover
      selected={isSelected}
      sx={{
        bgcolor: isSelected
          ? 'primary.soft'
          : isEven
          ? zebraBg
          : 'inherit',
        transition: 'background-color 0.15s ease',
      }}
    >
      {/* Selection Checkbox */}
      <TableCell padding="checkbox" sx={{ ...bodyCellStyle, pl: 2, width: 48 }}>
        <Checkbox
          size="small"
          checked={isSelected}
          onChange={() => onToggleSelect(bull.caravan_id)}
          sx={{
            color: 'text.secondary',
            '&.Mui-checked': {
              color: 'primary.main',
            },
          }}
        />
      </TableCell>

      {/* Caravan Tag - Clickable to Clinical History */}
      <TableCell sx={{ ...bodyCellStyle, fontWeight: 600, fontSize: 'data' }}>
        <CaravanTagLink
          label={bull.caravan_number}
          subtitle="Ver historia clínica →"
          tooltip="Ver Historia Clínica Veterinaria Completa"
          onClick={() => navigate(`/gestation/pre-service/${bull.caravan_id}`)}
        />
      </TableCell>

      {/* Aptitude Status */}
      <TableCell sx={bodyCellStyle}>{getStatusChip(bull.status)}</TableCell>

      {/* Biometry & Andrology */}
      <TableCell sx={bodyCellStyle}>
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
          <Tooltip title="Circunferencia Escrotal (Umbral mínimo Carrillo: 28 cm)">
            <Chip
              size="small"
              variant="outlined"
              label={bull.scrotal_circumference_cm ? `${bull.scrotal_circumference_cm} cm` : 'S/D'}
              sx={{
                fontWeight: 600,
                fontSize: 'min',
                borderColor:
                  bull.scrotal_circumference_cm && bull.scrotal_circumference_cm < 28
                    ? 'tone.danger.main'
                    : isDark
                    ? 'rgba(255, 255, 255, 0.12)'
                    : 'divider',
                color:
                  bull.scrotal_circumference_cm && bull.scrotal_circumference_cm < 28 ? 'tone.danger.main' : 'text.primary',
              }}
            />
          </Tooltip>

          <Tooltip title="Condición Corporal Escala 1-5 (Óptimo servicio: 3.0 - 3.5)">
            <Chip
              size="small"
              variant="outlined"
              label={bull.body_condition_score ? `CC ${bull.body_condition_score}` : 'S/D'}
              sx={{
                fontWeight: 600,
                fontSize: 'min',
                borderColor:
                  bull.body_condition_score && bull.body_condition_score < 2
                    ? 'tone.danger.main'
                    : isDark
                    ? 'rgba(255, 255, 255, 0.12)'
                    : 'divider',
              }}
            />
          </Tooltip>

          <Tooltip title="Líbido / Deseo de servicio en manga">
            <Chip
              size="small"
              variant="outlined"
              label={`Líbido ${bull.libido}`}
              sx={{ fontSize: 'min', fontWeight: 500 }}
            />
          </Tooltip>
        </Box>
      </TableCell>

      {/* Aplomos & Locomoción */}
      <TableCell sx={{ ...bodyCellStyle, maxWidth: 220 }}>
        <Typography variant="body2" noWrap sx={{ fontSize: 'support', color: 'text.secondary' }}>
          {bull.aplomo_notes || 'Sin observaciones locomotoras'}
        </Typography>
      </TableCell>

      {/* Laboratorio: Raspajes ETS & Serología */}
      <TableCell sx={{ ...bodyCellStyle, minWidth: 200 }}>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {bull.lab_samples && bull.lab_samples.some((s) => s.sample_type === 'PREPUCE_SCRAPE') ? (
            bull.lab_samples
              .filter((s) => s.sample_type === 'PREPUCE_SCRAPE')
              .slice(0, 2)
              .map((s) => (
                <Tooltip
                  key={s.id}
                  title={`Raspaje ETS R${s.sample_round} (${s.tube_number || 'S/N'}) - Fecha: ${s.sample_date} - Protocolo: ${s.protocol_number || 'Pendiente'}`}
                  arrow
                >
                  <Chip
                    size="small"
                    label={`R${s.sample_round}: ${
                      s.status === 'NEGATIVE_CLEARED'
                        ? 'Limpio'
                        : s.status === 'POSITIVE_DETECTED'
                        ? 'Positivo'
                        : 'Pend.'
                    }`}
                    color={
                      s.status === 'NEGATIVE_CLEARED'
                        ? 'success'
                        : s.status === 'POSITIVE_DETECTED'
                        ? 'error'
                        : 'warning'
                    }
                    sx={{ fontSize: 'min', fontWeight: 600, height: 20 }}
                  />
                </Tooltip>
              ))
          ) : (
            <Chip size="small" variant="outlined" label="Sin raspaje" sx={{ fontSize: 'min', height: 20 }} />
          )}

          {bull.lab_samples && bull.lab_samples.some((s) => s.sample_type === 'BLOOD_SEROLOGY') ? (
            bull.lab_samples
              .filter((s) => s.sample_type === 'BLOOD_SEROLOGY')
              .slice(0, 1)
              .map((s) => (
                <Tooltip
                  key={s.id}
                  title={`Serología Brucelosis (${s.tube_number || 'S/N'}) - Fecha: ${s.sample_date} - Protocolo: ${s.protocol_number || 'Pendiente'}`}
                  arrow
                >
                  <Chip
                    size="small"
                    label={`Sangre: ${
                      s.status === 'NEGATIVE_CLEARED'
                        ? 'Limpio'
                        : s.status === 'POSITIVE_DETECTED'
                        ? 'Positivo'
                        : 'Pend.'
                    }`}
                    color={
                      s.status === 'NEGATIVE_CLEARED'
                        ? 'success'
                        : s.status === 'POSITIVE_DETECTED'
                        ? 'error'
                        : 'primary'
                    }
                    sx={{ fontSize: 'min', fontWeight: 600, height: 20 }}
                  />
                </Tooltip>
              ))
          ) : (
            <Chip size="small" variant="outlined" label="Sin sangre" sx={{ fontSize: 'min', height: 20 }} />
          )}
        </Box>
      </TableCell>

      {/* Diagnósticos / Sanidad (Ultra Compact Pill Width 110) */}
      <TableCell sx={{ ...bodyCellStyle, width: 110, textAlign: 'center' }}>
        <Tooltip title="Haga clic para ver el detalle de diagnósticos y sanidad del toro" arrow>
          <Chip
            size="small"
            variant="outlined"
            onClick={() => onViewDiagnoses(bull)}
            label={
              diagnosesCount === 0
                ? 'Sin afección'
                : diagnosesCount === 1
                ? '1 Afección'
                : `${diagnosesCount} Afecciones`
            }
            sx={{
              fontWeight: 600,
              fontSize: 'min',
              height: 22,
              borderRadius: '4px',
              cursor: 'pointer',
              borderColor:
                diagnosesCount === 0
                  ? 'divider'
                  : hasDisqualifying
                  ? 'tone.danger.main'
                  : 'tone.attention.main',
              bgcolor:
                diagnosesCount === 0
                  ? 'transparent'
                  : hasDisqualifying
                  ? 'tone.danger.soft'
                  : 'tone.attention.soft',
              color:
                diagnosesCount === 0
                  ? 'text.secondary'
                  : hasDisqualifying
                  ? 'tone.danger.main'
                  : 'tone.attention.main',
              '&:hover': {
                bgcolor:
                  diagnosesCount === 0
                    ? 'action.hover'
                    : hasDisqualifying
                    ? 'tone.danger.soft'
                    : 'tone.attention.soft',
              },
            }}
          />
        </Tooltip>
      </TableCell>

      {/* Actions */}
      <TableCell align="right" sx={{ ...bodyCellStyle, borderRight: 0, width: 100 }}>
        <Stack direction="row" spacing={0.75} justifyContent="flex-end">
          <Tooltip title="Ver Historia Clínica Veterinaria">
            <IconButton
              size="small"
              onClick={() => navigate(`/gestation/pre-service/${bull.caravan_id}`)}
              sx={{
                borderRadius: '6px',
                bgcolor: 'primary.soft',
                color: 'primary.main',
                '&:hover': {
                  bgcolor: 'primary.soft',
                },
              }}
            >
              <FuseSvgIcon size={18}>heroicons-outline:clipboard-document-list</FuseSvgIcon>
            </IconButton>
          </Tooltip>

          {onEvaluate && (
          <Tooltip title="Evaluar en Planilla de Manga">
            <IconButton
              size="small"
              color="primary"
              onClick={() => onEvaluate(bull)}
              sx={{
                borderRadius: '6px',
                bgcolor: 'primary.soft',
                '&:hover': {
                  bgcolor: 'primary.soft',
                },
              }}
            >
              <FuseSvgIcon size={18}>heroicons-outline:table-cells</FuseSvgIcon>
            </IconButton>
          </Tooltip>
          )}
        </Stack>
      </TableCell>
    </TableRow>
  );
};

export default PreServiceBullRow;
