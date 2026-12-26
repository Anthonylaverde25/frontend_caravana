import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { toast } from 'sonner';
import { usePurchaseDestinationBatches } from '@/features/batches/hooks/usePurchaseDestinationBatches';
import { ExternalBatchForm, ExternalFormSection } from '../externalFormParts';
import { DestinationRule, adjustRules, needsTransitBatch } from '@/core/entry-orders/domain/rules/destinationCoverage';
import DestinationBatchField from './DestinationBatchField';
import DistributeDestinationsDialog from './DistributeDestinationsDialog';
import DistributionSummary from './DistributionSummary';
import { summaryOf } from './lineSplit';
import { useDistributionLines } from './useDistributionLines';

type DestinationMode = 'SAME' | 'DISTRIBUTE' | 'LATER';

/** A planned order may leave the destination to the reception; "Registrar ingreso" is the reception. */
const modesOf = (atReception: boolean): { value: DestinationMode; label: string }[] =>
  atReception
    ? [
        { value: 'SAME', label: 'Lote único' },
        { value: 'DISTRIBUTE', label: 'Por categoría' },
        { value: 'LATER', label: 'Asignar después' }
      ]
    : [
        { value: 'LATER', label: 'Definir al recibir' },
        { value: 'SAME', label: 'Lote único' },
        { value: 'DISTRIBUTE', label: 'Por categoría' }
      ];

interface ExternalDestinationSectionProps {
  form: ExternalBatchForm;
  /** "Registrar ingreso": the animals are received with this same form. */
  atReception?: boolean;
  /** Shown under the choice, inside the section: the transit batch, when something may go there. */
  children?: React.ReactNode;
}

/**
 * Where the animals of the purchase go: decided at the reception of each DTE ("Definir al recibir"),
 * all to one own batch, or distributed by category (and within it by sex or breed). What is left without a destination goes
 * to a transit batch. Keeps `needs_transit_batch` in the form, which is what shows the transit
 * batch's (optional) name, and drops the rules a change of the troop leaves without meaning.
 */
export const ExternalDestinationSection: React.FC<ExternalDestinationSectionProps> = ({ form, atReception = false, children }) => {
  const { watch, setValue, formState } = form;
  const { batches } = usePurchaseDestinationBatches();
  const [isDistributing, setIsDistributing] = useState(false);
  const mode = watch('destination_mode');
  const sameBatchId = watch('same_batch_id');
  // The form's input type leaves every field optional; the schema guarantees them.
  const watchedRules = watch('destinations');
  const rules = useMemo(() => (watchedRules ?? []) as DestinationRule[], [watchedRules]);
  const composition = watch('sex_composition');
  const lines = useDistributionLines(watch('categories'), watch('breeds'));
  // The lines the rules were made for: a line or breed removed shifts the ones after it.
  const linesBefore = useRef(lines);
  const sameError = formState.errors.same_batch_id?.message;

  const needsTransit = useMemo(() => {
    if (mode === 'SAME') return false;
    if (mode === 'LATER') return true;
    return needsTransitBatch(lines, composition, rules);
  }, [mode, lines, composition, rules]);

  useEffect(() => {
    if (watch('needs_transit_batch') !== needsTransit) setValue('needs_transit_batch', needsTransit);
  }, [needsTransit, setValue, watch]);

  // A line or breed removed, or a troop no longer of both sexes, leaves some rules without meaning.
  useEffect(() => {
    // Until the catalogue tells each category's sex, a split by sex cannot be judged.
    if (lines.some((line) => line.categorySex == null)) return;

    if (mode !== 'DISTRIBUTE' || lines.length === 0) {
      linesBefore.current = lines;
      return;
    }

    const adjusted = adjustRules(rules, lines, composition, linesBefore.current);
    linesBefore.current = lines;

    if (
      adjusted.dropped > 0 ||
      adjusted.rules.length !== rules.length ||
      adjusted.rules.some((r, i) => r.sex_scope !== rules[i]?.sex_scope || (r.breed_position ?? null) !== (rules[i]?.breed_position ?? null))
    ) {
      setValue('destinations', adjusted.rules);

      if (adjusted.dropped > 0)
        toast.warning(
          'Un destino dejó de aplicar con los cambios de la tropa y se quitó: revisá la distribución.'
        );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, composition]);

  return (
    <ExternalFormSection id="destination" title="Destino" fill>
      {/* The same choice the reception offers: one batch first, distributed when the troop asks for it. */}
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        value={mode ?? (atReception ? 'SAME' : 'LATER')}
        onChange={(_, next: DestinationMode | null) => {
          if (next) setValue('destination_mode', next, { shouldValidate: formState.isSubmitted });
          if (next === 'DISTRIBUTE' || (next === null && mode === 'DISTRIBUTE')) setIsDistributing(true);
        }}
        aria-label="Destino de los animales"
        sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600 } }}
      >
        {modesOf(atReception).map((option) => (
          <ToggleButton
            key={option.value}
            value={option.value}
          >
            {option.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {mode === 'SAME' && (
        <DestinationBatchField
          label="Lote destino"
          required
          value={sameBatchId ?? null}
          batches={batches}
          subtitle="Toda la tropa"
          emptyLabel="Elegí un lote"
          error={sameError}
          helperText="Los animales entran directo a este lote cuando se reciben."
          onChange={(batchId) =>
            setValue('same_batch_id', batchId, { shouldValidate: formState.isSubmitted })
          }
        />
      )}

      {mode === 'DISTRIBUTE' && (
        <Box sx={{ bgcolor: 'action.hover', borderRadius: '6px', p: 1.5 }}>
          {rules.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Ninguna categoría tiene destino todavía.
            </Typography>
          ) : (
            <DistributionSummary
              entries={summaryOf(lines, rules)}
              nameOf={(id) => batches.find((b) => b.id === id)?.name ?? `Lote #${id}`}
              transitLabel={atReception ? 'Asignar después' : 'Se define al recibir'}
            />
          )}
          <Button
            size="small"
            onClick={() => setIsDistributing(true)}
            startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrows-pointing-out</FuseSvgIcon>}
            sx={{ mt: 1, textTransform: 'none', fontWeight: 600 }}
          >
            {rules.length === 0 ? 'Distribuir…' : 'Editar distribución'}
          </Button>
        </Box>
      )}

      {mode === 'LATER' && (
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 'support' }}>
          {atReception
            ? 'Los animales entran a un lote de tránsito y se asignan a un lote propio después.'
            : 'Se elige al recibir cada DTE: a qué lote va cada categoría, raza y sexo.'}
        </Typography>
      )}

      {children}

      <DistributeDestinationsDialog
        open={isDistributing}
        lines={lines}
        composition={composition}
        rules={rules}
        batches={batches}
        onClose={() => setIsDistributing(false)}
        onApply={(next) => {
          setValue('destinations', next);
          setIsDistributing(false);
        }}
      />
    </ExternalFormSection>
  );
};

export default ExternalDestinationSection;
