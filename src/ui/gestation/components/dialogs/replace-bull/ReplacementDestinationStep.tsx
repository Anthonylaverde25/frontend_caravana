import { localDateTimeNow } from '@/core/service-orders/domain/rules/bullExit';
import React from 'react';
import {
  Box,
  Typography,
  Stack,
  TextField,
  Alert,
  Chip,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BullDestination } from '@/core/service-orders/domain/rules/bullDestinations';
import { bullDestinationItems } from '../withdraw-bulls/bullDestinationItems';

interface ReplacementDestinationStepProps {
  batches: BullDestination[];
  destinationBatchId: number | null;
  onDestinationBatchChange: (id: number | null) => void;
  /** The batch the bull came from, as his movements record it; null when unknown. */
  defaultDonorBatch: BullDestination | null;
  /** Day of the movement that brought him into the serviced batch. */
  originMovedOn: string | null;
  /** Set on "Siguiente" when no destination was chosen. */
  destinationMissing: boolean;
  reason: string;
  replacementDate: string;
  onReplacementDateChange: (date: string) => void;
  /** Day the bull joined the service: the stay cannot close before it. */
  minDate?: string | null;
  notes: string;
  onNotesChange: (notes: string) => void;
}

export const ReplacementDestinationStep: React.FC<ReplacementDestinationStepProps> = ({
  batches,
  destinationBatchId,
  onDestinationBatchChange,
  defaultDonorBatch,
  originMovedOn,
  destinationMissing,
  reason,
  replacementDate,
  onReplacementDateChange,
  minDate,
  notes,
  onNotesChange,
}) => {
  const isDeath = reason === 'DEATH';
  const movedOnLabel = originMovedOn ? originMovedOn.split('-').reverse().join('/') : null;

  const destinationHelp = (() => {
    if (destinationMissing) {
      return defaultDonorBatch
        ? 'Indicá a qué lote va el toro.'
        : 'Indicá a qué lote va el toro: no hay un movimiento que diga de dónde vino.';
    }
    if (defaultDonorBatch && destinationBatchId === defaultDonorBatch.id) {
      return `Vuelve al lote de donde vino${movedOnLabel ? ` (entró al servicio el ${movedOnLabel})` : ''}.`;
    }
    if (!defaultDonorBatch && destinationBatchId === null) {
      return 'No hay registro de dónde vino: elegí el lote.';
    }
    return 'Puede derivarlo a un Lote de Enfermería, Hospital o Cuarentena si requiere curaciones.';
  })();

  return (
    <Stack spacing={2.5}>
      {/* Sección 1: Destino Físico del Reproductor Saliente */}
      <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Lote de Destino del Reproductor Saliente *
          </Typography>
          {defaultDonorBatch && !isDeath && (
            <Chip
              icon={<FuseSvgIcon size={14}>heroicons-outline:arrow-uturn-left</FuseSvgIcon>}
              label={`Origen previo: ${defaultDonorBatch.name}`}
              size="small"
              variant="outlined"
              color="primary"
              onClick={() => onDestinationBatchChange(defaultDonorBatch.id)}
              sx={{ fontWeight: 600, fontSize: 'min', cursor: 'pointer' }}
            />
          )}
        </Stack>

        {isDeath ? (
          <Alert
            severity="info"
            icon={<FuseSvgIcon size={20}>heroicons-outline:information-circle</FuseSvgIcon>}
            sx={{ borderRadius: '8px' }}
          >
            Al registrarse el motivo <strong>Muerte en Potrero</strong>, el reproductor no será trasladado a ningún lote físico y se asentará su baja definitiva.
          </Alert>
        ) : (
          <TextField
            select
            fullWidth
            variant="filled"
            label="Seleccione el lote a donde será trasladado"
            value={destinationBatchId ?? ''}
            onChange={(e) => onDestinationBatchChange(e.target.value ? Number(e.target.value) : null)}
            error={destinationMissing}
            helperText={destinationHelp}
            InputProps={{
              disableUnderline: true,
              sx: {
                borderRadius: '8px',
                bgcolor: 'background.default',
                '&:hover': { bgcolor: 'action.hover' },
              },
            }}
          >
            {bullDestinationItems(batches, (batch) => (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 1 }}>
                <span>{batch.name}</span>
                {batch.id === defaultDonorBatch?.id && (
                  <Chip label="Origen previo" size="small" color="primary" sx={{ height: 20, fontSize: 'min' }} />
                )}
              </Box>
            ))}
          </TextField>
        )}
      </Box>

      {/* Sección 2: Fecha Efectiva del Reemplazo */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
          Fecha y Hora de la Sustitución *
        </Typography>
        <TextField
          type="datetime-local"
          fullWidth
          variant="filled"
          value={replacementDate}
          onChange={(e) => onReplacementDateChange(e.target.value)}
          inputProps={{ min: minDate ? `${minDate.slice(0, 10)}T00:00` : undefined, max: localDateTimeNow() }}
          helperText={minDate ? `Desde el ${minDate.slice(0, 10).split('-').reverse().join('/')}, día en que entró al servicio, hasta hoy.` : 'Hasta hoy.'}
          InputLabelProps={{ shrink: true }}
          InputProps={{
            disableUnderline: true,
            sx: {
              borderRadius: '8px',
              bgcolor: 'background.default',
              '&:hover': { bgcolor: 'action.hover' },
            },
          }}
        />
      </Box>

      {/* Sección 3: Observaciones y Diagnóstico Clínico */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
          Observaciones Clínicas y Notas de Campo
        </Typography>
        <TextField
          multiline
          rows={3}
          fullWidth
          variant="filled"
          placeholder="Ej: Claudicación en miembro posterior izquierdo por posible úlcera podal en potrero 3. Derivado para pediluvio y tratamiento..."
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          InputProps={{
            disableUnderline: true,
            sx: {
              borderRadius: '8px',
              bgcolor: 'background.default',
              '&:hover': { bgcolor: 'action.hover' },
            },
          }}
        />
      </Box>
    </Stack>
  );
};

export default ReplacementDestinationStep;
