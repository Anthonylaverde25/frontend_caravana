import type { ReactNode } from 'react';
import { Alert, Box, FormControlLabel, MenuItem, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import type { ServiceClosureBullAction, ServiceClosureRemainingFemalesAction } from '@/core/service-orders/domain/entities/Closing';
import type { BatchOption } from '../../diagnosis-entry/DiagnosisEntryRow';
import type { ClosingDecisions, EmptiesGroup, ProjectedClosing } from '@/core/service-orders/domain/rules/closing';
import { type BullHome, BULLS_APART } from '@/core/service-orders/domain/rules/bullReturn';
import type { BullDestination } from '@/core/service-orders/domain/rules/bullDestinations';
import BullDestinationsTable from '../withdraw-bulls/BullDestinationsTable';
import { bullDestinationItems } from '../withdraw-bulls/bullDestinationItems';
import EmptiesDestinationFields from './EmptiesDestinationFields';

interface BullsDecisionStepProps {
  projection: ProjectedClosing;
  /** The final empties decided here; the ones of a Recría batch may be decided with its pregnant ones. */
  empties: EmptiesGroup[];
  decisions: ClosingDecisions;
  onDecisions: (patch: Partial<ClosingDecisions>) => void;
  /** The bulls with the batch each came from, the one they share (null if not), and where all or each can go. */
  bullReturn: { homes: BullHome[]; home: number | null; apart: boolean; options: BullDestination[]; optionsFor: (bullId: number) => BullDestination[] };
  /** The destinations that can take these females (never the Torada or a steer batch). */
  destinationsFor: (femaleIds: number[]) => BatchOption[];
}

const BULL_OPTIONS: { value: ServiceClosureBullAction; label: string; help: string }[] = [
  { value: 'MOVE_NOW', label: 'Trasladar ahora', help: 'Los toros salen del lote el día del cierre.' },
  { value: 'SCHEDULE', label: 'Programar el traslado', help: 'Se emite una orden de transferencia para el día indicado.' },
  { value: 'STAY', label: 'Permanecen en el lote', help: 'Los toros siguen con las vacas.' },
];

const fieldSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover' } };

/**
 * Step 3, once the diagnoses are confirmed: what happens with the bulls still in the batch. If
 * they do not leave now, the non-pregnant females that would stay with them must leave the batch
 * or go on in a continuation order: otherwise they would be exposed with no order recording it.
 */
export default function BullsDecisionStep({ projection, empties, decisions, onDecisions, bullReturn, destinationsFor }: BullsDecisionStepProps) {
  const keepsBulls = decisions.bullAction !== null && decisions.bullAction !== 'MOVE_NOW';
  const batchSelect = (label: string, value: number | null, onChange: (id: number | null) => void, options: ReactNode, help?: string) => (
    <TextField
      select
      SelectProps={{ displayEmpty: true }}
      fullWidth
      variant="filled"
      label={label}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      helperText={help}
      sx={fieldSx}
    >
      {options}
    </TextField>
  );

  const staysHome = decisions.bullAction === 'MOVE_NOW' && bullReturn.home !== null && decisions.bullDestinationBatchId === bullReturn.home;
  const perBull = decisions.bullDestinations;
  const bullSelect = batchSelect(
    'Lote de destino de los toros',
    decisions.bullDestinationBatchId,
    (id) => onDecisions({ bullDestinationBatchId: id }),
    bullDestinationItems(bullReturn.options),
    staysHome ? `Siguen en ${bullReturn.homes[0].batchName}, su lote: sólo salen del servicio.` : undefined
  );

  return (
    <Stack spacing={2.5}>
      <Typography variant="body2">
        Toros en el lote: <strong>{bullReturn.homes.map((bull) => bull.identification).join(', ')}</strong>
      </Typography>

      <RadioGroup
        value={decisions.bullAction ?? ''}
        onChange={(e) => {
          const bullAction = e.target.value as ServiceClosureBullAction;
          onDecisions({
            bullAction,
            remainingAction: bullAction === 'SCHEDULE' && decisions.remainingAction === 'CONTINUE_SERVICE' ? null : decisions.remainingAction,
          });
        }}
      >
        {BULL_OPTIONS.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={<Radio size="small" />}
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{option.label}</Typography>
                <Typography variant="caption" color="text.secondary">{option.help}</Typography>
              </Box>
            }
          />
        ))}
      </RadioGroup>

      {decisions.bullAction === 'MOVE_NOW' && (
        <Stack spacing={2}>
          {perBull ? (
            <BullDestinationsTable
              bulls={bullReturn.homes.map((bull) => ({ id: bull.bullId, identification: bull.identification, origin: bull.batchName }))}
              batchesFor={bullReturn.optionsFor}
              values={perBull}
              onChange={(bullId, batchId) => onDecisions({ bullDestinations: { ...perBull, [bullId]: batchId } })}
            />
          ) : (
            bullSelect
          )}
          {empties.length > 0 && (
            <EmptiesDestinationFields
              groups={empties}
              targets={decisions.emptiesTargets}
              onChange={(emptiesTargets) => onDecisions({ emptiesTargets })}
              destinationsFor={destinationsFor}
            />
          )}
        </Stack>
      )}

      {decisions.bullAction === 'SCHEDULE' && bullReturn.apart && (
        <Alert severity="warning" sx={{ fontSize: 'support', py: 0.5 }}>{BULLS_APART}</Alert>
      )}

      {decisions.bullAction === 'SCHEDULE' && !bullReturn.apart && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          {bullSelect}
          <TextField
            type="date"
            variant="filled"
            label="Fecha programada"
            value={decisions.scheduledMovementDate}
            onChange={(e) => onDecisions({ scheduledMovementDate: e.target.value })}
            InputLabelProps={{ shrink: true }}
            sx={{ ...fieldSx, minWidth: 200 }}
          />
        </Stack>
      )}

      {keepsBulls && projection.nonPregnantInServiceBatch > 0 && (
        <Box>
          <Alert severity="warning" sx={{ fontSize: 'support', py: 0.5, mb: 1.5 }}>
            {projection.nonPregnantInServiceBatch} vientre(s) no preñado(s) quedarían con los toros después del cierre.
          </Alert>
          <RadioGroup
            value={decisions.remainingAction ?? ''}
            onChange={(e) => onDecisions({ remainingAction: e.target.value as ServiceClosureRemainingFemalesAction })}
          >
            <FormControlLabel value="MOVE_OUT" control={<Radio size="small" />} label="Salen del lote de servicio ahora" />
            <FormControlLabel
              value="CONTINUE_SERVICE"
              disabled={decisions.bullAction === 'SCHEDULE'}
              control={<Radio size="small" />}
              label={
                decisions.bullAction === 'SCHEDULE'
                  ? 'Siguen en servicio (no disponible si el traslado de los toros se programa)'
                  : 'Siguen en servicio con estos toros: se abre una orden de continuación'
              }
            />
          </RadioGroup>
          {decisions.remainingAction === 'MOVE_OUT' &&
            batchSelect(
              'Lote al que salen',
              decisions.remainingTargetBatchId,
              (id) => onDecisions({ remainingTargetBatchId: id }),
              destinationsFor(projection.nonPregnantIds).map((batch) => (
                <MenuItem key={batch.id} value={batch.id}>{batch.name}</MenuItem>
              ))
            )}
        </Box>
      )}
    </Stack>
  );
}
