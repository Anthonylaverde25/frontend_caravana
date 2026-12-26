import { Alert, Box, Button, Grid, Paper, Stack, TextField, Typography } from '@mui/material';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import type { ServiceOrderDiagnosis } from '@/features/gestation/hooks/useServiceOrders';
import { formatDay, todayIso } from '@/ui/gestation/utils/reproductiveVerdict';
import { unplannedExposureText } from '@/ui/gestation/utils/unplannedExposure';
import type { BatchOption } from '../../diagnosis-entry/DiagnosisEntryRow';
import type { ClosingDecisions, EmptiesGroup, ProjectedClosing } from '@/core/service-orders/domain/rules/closing';
import type { ConceptionOriginsController } from './useConceptionOrigins';
import ConceptionOriginQuestion from './ConceptionOriginQuestion';
import EmptiesDestinationFields from './EmptiesDestinationFields';

interface CloseConfirmationStepProps {
  diagnosis: ServiceOrderDiagnosis;
  projection: ProjectedClosing;
  /** When the ones that were with other bulls before got pregnant: only the user knows. */
  conception: ConceptionOriginsController;
  decisions: ClosingDecisions;
  onDecisions: (patch: Partial<ClosingDecisions>) => void;
  /** The destinations that can take these females (never the Torada or a steer batch). */
  destinationsFor: (femaleIds: number[]) => BatchOption[];
  /** The final empties decided here: none while the bulls or the step to Cría decide on them. */
  empties: EmptiesGroup[];
  /** No verdicts came with the closing: its day is chosen here. */
  canChooseDate: boolean;
  /** Day of the latest tacto: the first one the order can be closed on. */
  lastTacto: string | null;
  /** Takes the user to "Cargar tacto" (close mode) for the females still pending. */
  onLoadPending: () => void;
}

function Figure({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '8px', textAlign: 'center' }}>
      <Typography variant="h6" sx={{ fontWeight: 600, color: tone ?? 'text.primary' }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
    </Paper>
  );
}

/**
 * What the order closes with, read-only, and the order-level decisions. A female still pending on
 * the closing day is loaded in "Cargar tacto", never here.
 */
export default function CloseConfirmationStep({
  diagnosis,
  projection,
  conception,
  decisions,
  onDecisions,
  destinationsFor,
  empties,
  canChooseDate,
  lastTacto,
  onLoadPending,
}: CloseConfirmationStepProps) {
  const openIncidents = diagnosis.incidents.filter((incident) => incident.status === 'OPEN');
  const unplanned = unplannedExposureText(projection.unplanned);

  return (
    <Stack spacing={2.5}>
      {canChooseDate && (
        <TextField
          type="date"
          variant="filled"
          label="Fecha del cierre"
          value={decisions.closingDate}
          onChange={(e) => onDecisions({ closingDate: e.target.value || todayIso() })}
          InputLabelProps={{ shrink: true }}
          inputProps={{ min: lastTacto ?? undefined, max: todayIso() }}
          helperText={lastTacto ? `Desde el último tacto: ${formatDay(lastTacto)}` : undefined}
          sx={{ maxWidth: 240, '& .MuiInputBase-root': { bgcolor: 'action.hover' } }}
        />
      )}

      {projection.stillPending > 0 && (
        <Alert
          severity="warning"
          sx={{ fontSize: 'support' }}
          action={
            <Button color="inherit" size="small" onClick={onLoadPending} sx={{ textTransform: 'none', fontWeight: 600 }}>
              Cargarlos
            </Button>
          }
        >
          Con cierre el {formatDay(decisions.closingDate)} quedan {projection.stillPending} vientre(s) sin veredicto final.
        </Alert>
      )}

      {conception.questions.map((question) => (
        <ConceptionOriginQuestion
          key={question.key}
          question={question}
          answers={conception.answers}
          onAnswer={conception.answer}
          error={conception.errors[question.key]}
        />
      ))}

      <Grid container spacing={1.5}>
        <Grid size={{ xs: 6, md: 2.4 }}><Figure label="Preñadas" value={projection.pregnant} tone="success.main" /></Grid>
        <Grid size={{ xs: 6, md: 2.4 }}><Figure label="Vacías" value={projection.empty} tone="error.main" /></Grid>
        <Grid size={{ xs: 6, md: 2.4 }}><Figure label="Sin diagnóstico" value={projection.notDiagnosed} /></Grid>
        <Grid size={{ xs: 6, md: 2.4 }}><Figure label="Salidas (muerte / venta)" value={projection.exited} /></Grid>
        <Grid size={{ xs: 12, md: 2.4 }}>
          <Figure label="Preñez final" value={projection.rate !== null ? `${projection.rate.toFixed(1)}%` : '—'} tone="primary.main" />
        </Grid>
      </Grid>

      {unplanned && (
        <Typography variant="body2" color="text.secondary">
          {unplanned}. Queda aparte de la preñez final.
        </Typography>
      )}

      {projection.inOtherOrder > 0 && (
        <Typography variant="body2" color="text.secondary">
          {projection.inOtherOrder === 1
            ? '1 hembra cuenta en la otra orden: queda aparte de la preñez final.'
            : `${projection.inOtherOrder} hembras cuentan en la otra orden: quedan aparte de la preñez final.`}
        </Typography>
      )}

      <Typography variant="caption" color="text.secondary">
        La tasa es preñadas sobre preñadas + vacías: los vientres sin diagnóstico y las salidas quedan fuera.
        Cierre: {formatDay(decisions.closingDate)}.
      </Typography>

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>Rondas</Typography>
        {diagnosis.rounds.map((round) => (
          <Typography key={round.id} variant="body2" color="text.secondary">
            Ronda {round.number} · {formatDay(round.round_date)}: {round.diagnosed} vientres ({round.pregnant} preñadas, {round.empty} vacías
            {round.rechecks > 0 ? `, ${round.rechecks} re-tactos` : ''})
          </Typography>
        ))}
        {projection.statedThisRound > 0 && (
          <Typography variant="body2" color="text.secondary">
            Ronda del cierre · {formatDay(decisions.closingDate)}: {projection.statedThisRound} vientres cargados ahora
          </Typography>
        )}
      </Box>

      {openIncidents.length > 0 && (
        <Alert severity="warning" sx={{ fontSize: 'support' }}>
          {openIncidents.length} novedad(es) abierta(s): no impiden cerrar.
          {openIncidents.map((incident) => (
            <Typography key={incident.id} variant="caption" sx={{ display: 'block' }}>• {incident.detail}</Typography>
          ))}
        </Alert>
      )}

      {empties.length > 0 && (
        <EmptiesDestinationFields
          groups={empties}
          targets={decisions.emptiesTargets}
          onChange={(emptiesTargets) => onDecisions({ emptiesTargets })}
          destinationsFor={destinationsFor}
        />
      )}

      <EmployeeAssigneeSelect
        size="small"
        label="Completada en campo por (opcional)"
        emptyLabel="Sin indicar"
        value={decisions.completedByEmployeeId}
        onChange={(id) => onDecisions({ completedByEmployeeId: id })}
      />

      <TextField
        fullWidth
        multiline
        minRows={2}
        variant="filled"
        label="Observaciones del cierre (opcional)"
        value={decisions.observations}
        onChange={(e) => onDecisions({ observations: e.target.value })}
        sx={{ bgcolor: 'action.hover' }}
      />
    </Stack>
  );
}
