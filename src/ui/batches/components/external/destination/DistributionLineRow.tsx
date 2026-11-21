import React, { useState } from 'react';
import { Box, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { DestinationSexScope, SexComposition } from '@/features/entry-orders/types';
import { DestinationRule, DistributionLine, ruleLabel, splittable } from './coverage';
import DestinationBatchField from './DestinationBatchField';

interface DistributionLineRowProps {
  line: DistributionLine;
  composition: SexComposition | null | undefined;
  /** The rules of this line only. */
  rules: DestinationRule[];
  batches: Batch[];
  /** Names of the batches the rules point to, for one that is not in `batches`. */
  batchNames: Record<number, string>;
  onChange: (rules: DestinationRule[]) => void;
  /** What an empty field says: "Asignar después" on the order, the transit batch at the reception. */
  emptyLabel?: string;
  /** A narrow column (the reception aside): the line and its batch on one row. */
  compact?: boolean;
}

/**
 * One category line of the troop: where its animals go. A line that admits both sexes in a troop
 * of both can send the males and the females to different batches ("Por sexo"),
 * each field with the head of its sex when the purchase declared them.
 * Its head per sex are not known until the animals arrive, so only the line's head are shown.
 */
export const DistributionLineRow: React.FC<DistributionLineRowProps> = ({
  line,
  composition,
  rules,
  batches,
  batchNames,
  onChange,
  emptyLabel,
  compact = false
}) => {
  const canSplit = splittable(line, composition);
  // Kept apart from the rules: a line can be split before any batch is chosen for its sexes.
  const [splitWanted, setSplitWanted] = useState(() => rules.some((r) => r.sex_scope !== 'ALL'));
  const isSplit = canSplit && splitWanted;
  const batchOf = (scope: DestinationSexScope) =>
    rules.find((r) => r.sex_scope === scope)?.destination_batch_id ?? null;

  const set = (scope: DestinationSexScope, batchId: number | null) => {
    const others = rules.filter((r) => r.sex_scope !== scope);

    onChange(
      batchId == null
        ? others
        : [...others, { category_position: line.position, sex_scope: scope, destination_batch_id: batchId }]
    );
  };

  // Splitting starts both sexes where the whole line was going; joining keeps the males' batch.
  const toggleSplit = (split: boolean) => {
    setSplitWanted(split);

    const from = split ? batchOf('ALL') : (batchOf('M') ?? batchOf('H'));

    onChange(
      from == null
        ? []
        : split
          ? [
              { category_position: line.position, sex_scope: 'M', destination_batch_id: from },
              { category_position: line.position, sex_scope: 'H', destination_batch_id: from }
            ]
          : [{ category_position: line.position, sex_scope: 'ALL', destination_batch_id: from }]
    );
  };

  const field = (scope: DestinationSexScope, label: string) => (
    <DestinationBatchField
      variant={compact ? 'button' : 'field'}
      emptyLabel={emptyLabel}
      label={label}
      value={batchOf(scope)}
      batches={batches}
      subtitle={ruleLabel(line, scope)}
      fallbackName={batchOf(scope) != null ? batchNames[batchOf(scope) as number] : null}
      onChange={(batchId) => set(scope, batchId)}
    />
  );

  if (compact) {
    const sexes = line.males != null && line.females != null ? ` · ${line.males} M y ${line.females} H` : '';
    const caption = line.headLabel ?? (line.headCount != null ? `${line.headCount} cab. compradas${sexes}` : null);

    return (
      <Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: isSplit ? '1fr' : '108px minmax(0, 1fr)', gap: 1.5, alignItems: 'center' }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.86rem', lineHeight: 1.2 }}>
                {line.categoryName}
              </Typography>
              {caption && (
                <Typography variant="caption" color="text.secondary" noWrap component="div" title={line.purchaseLabel ?? undefined} sx={{ lineHeight: 1.3 }}>
                  {caption}
                </Typography>
              )}
            </Box>
          </Stack>
          {!isSplit && field('ALL', 'Lote')}
        </Box>
        {canSplit && (
          <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            value={isSplit ? 'SPLIT' : 'TOGETHER'}
            onChange={(_, next: 'SPLIT' | 'TOGETHER' | null) => next && toggleSplit(next === 'SPLIT')}
            aria-label={`Destino de ${line.categoryName}`}
            sx={{ mt: 1, '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, py: 0.3, fontSize: '0.78rem' } }}
          >
            <ToggleButton value="TOGETHER">Todos juntos</ToggleButton>
            <ToggleButton value="SPLIT">Por sexo</ToggleButton>
          </ToggleButtonGroup>
        )}
        {isSplit && (
          <Stack spacing={1} sx={{ mt: 1 }}>
            {(['M', 'H'] as const).map((sex) => (
              <Box key={sex} sx={{ display: 'grid', gridTemplateColumns: '108px minmax(0, 1fr)', gap: 1.5, alignItems: 'center' }}>
                <Typography variant="body2" sx={{ fontSize: '0.82rem', pl: 1.5 }}>
                  {sex === 'M' ? 'Machos' : 'Hembras'}
                </Typography>
                {field(sex, sex === 'M' ? 'Machos' : 'Hembras')}
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    );
  }

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 1 }}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
        >
          <Box
            sx={{
              width: 26,
              height: 26,
              borderRadius: '6px',
              border: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontFamily: 'monospace',
              fontSize: '0.8rem'
            }}
          >
            {line.position}
          </Box>
          <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>{line.categoryName}</Typography>
          {line.headLabel ? (
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              {line.headLabel}
            </Typography>
          ) : (
            line.headCount != null && (
              <Typography
                variant="caption"
                color="text.secondary"
              >
                {line.headCount} cab.
                {line.males != null && line.females != null ? ` · ${line.males} machos y ${line.females} hembras` : ''}
              </Typography>
            )
          )}
        </Stack>
      </Stack>
      {line.purchaseLabel && (
        <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: -0.5, mb: 1, lineHeight: 1.3 }}>
          {line.purchaseLabel}
        </Typography>
      )}

      {canSplit && (
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={isSplit ? 'SPLIT' : 'TOGETHER'}
          onChange={(_, next: 'SPLIT' | 'TOGETHER' | null) => next && toggleSplit(next === 'SPLIT')}
          aria-label={`Destino de ${line.categoryName}`}
          sx={{ mb: 1.25, '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, py: 0.4, fontSize: '0.78rem' } }}
        >
          <ToggleButton value="TOGETHER">Todos juntos</ToggleButton>
          <ToggleButton value="SPLIT">Por sexo</ToggleButton>
        </ToggleButtonGroup>
      )}

      {isSplit ? (
        <Stack spacing={1.5}>
          {field('M', line.males != null ? `Machos · ${line.males} cab.` : 'Machos')}
          {field('H', line.females != null ? `Hembras · ${line.females} cab.` : 'Hembras')}
        </Stack>
      ) : (
        field('ALL', 'Destino')
      )}
    </Box>
  );
};

export default DistributionLineRow;
