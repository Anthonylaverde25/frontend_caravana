import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { toast } from 'sonner';
import { usePurchaseDestinationBatches } from '@/features/batches/hooks/usePurchaseDestinationBatches';
import { ExternalBatchForm, ExternalFormSection } from '../externalFormParts';
import { DestinationRule, adjustRules, needsTransitBatch, ruleLabel, uncovered } from './coverage';
import DestinationBatchField from './DestinationBatchField';
import DistributeDestinationsDialog from './DistributeDestinationsDialog';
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
 * all to one own batch, or distributed by category and sex. What is left without a destination goes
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
  const lines = useDistributionLines(watch('categories'));
  const sameError = formState.errors.same_batch_id?.message;

  const needsTransit = useMemo(() => {
    if (mode === 'SAME') return false;
    if (mode === 'LATER') return true;
    return needsTransitBatch(lines, composition, rules);
  }, [mode, lines, composition, rules]);

  useEffect(() => {
    if (watch('needs_transit_batch') !== needsTransit) setValue('needs_transit_batch', needsTransit);
  }, [needsTransit, setValue, watch]);

  // A line removed or a troop that is no longer of both sexes leaves some rules without meaning.
  useEffect(() => {
    if (mode !== 'DISTRIBUTE' || lines.length === 0) return;

    const adjusted = adjustRules(rules, lines, composition);

    if (
      adjusted.dropped > 0 ||
      adjusted.rules.length !== rules.length ||
      adjusted.rules.some((r, i) => r.sex_scope !== rules[i]?.sex_scope)
    ) {
      setValue('destinations', adjusted.rules);

      if (adjusted.dropped > 0)
        toast.warning(
          'Un destino dejó de aplicar con los cambios de la tropa y se quitó: revisá la distribución.'
        );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, composition]);

  const left = uncovered(lines, composition, rules);

  return (
    <ExternalFormSection
      id="destination"
      title="Destino"
      description={
        atReception
          ? 'A qué lote propio entran los animales al recibirlos.'
          : 'A qué lote propio van los animales. Si todavía no se sabe, se decide al recibir cada DTE.'
      }
    >
      {/* The same choice the reception offers: one batch first, distributed when the troop asks for it. */}
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        value={mode ?? (atReception ? 'SAME' : 'LATER')}
        onChange={(_, next: DestinationMode | null) =>
          next && setValue('destination_mode', next, { shouldValidate: formState.isSubmitted })
        }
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
        <Box sx={{ border: 1, borderColor: 'divider', borderRadius: '6px', p: 1.5 }}>
          <Stack spacing={0.5}>
            {rules.length === 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Ninguna categoría tiene destino todavía.
              </Typography>
            )}
            {rules.map((rule) => (
              <Typography
                key={`${rule.category_position}-${rule.sex_scope}`}
                variant="body2"
              >
                {ruleLabel(
                  lines.find((l) => l.position === rule.category_position),
                  rule.sex_scope
                )}{' '}
                →{' '}
                <strong>
                  {batches.find((b) => b.id === rule.destination_batch_id)?.name ??
                    `Lote #${rule.destination_batch_id}`}
                </strong>
              </Typography>
            ))}
            {left.map((pair) => (
              <Typography
                key={`${pair.position}-${pair.sex}`}
                variant="body2"
                color="text.secondary"
              >
                {ruleLabel(
                  lines.find((l) => l.position === pair.position),
                  pair.sex
                )}{' '}
                → {atReception ? 'asignar después' : 'se define al recibir'}
              </Typography>
            ))}
          </Stack>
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
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
          {atReception
            ? 'Los animales entran a un lote de tránsito y se asignan a un lote propio después.'
            : 'En la pantalla de recepción se elige a qué lote va cada categoría y sexo. Lo que quede sin destino entra a un lote de tránsito.'}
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
