import React, { useState } from 'react';
import { Box, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { SexComposition } from '@/features/entry-orders/types';
import { type DestinationRule, type DistributionLine, ruleLabel } from '@/core/entry-orders/domain/rules/destinationCoverage';
import DestinationBatchField from './DestinationBatchField';
import {
  LINE_SPLIT_LABEL,
  type LineGroup,
  type LineSplit,
  batchOfGroup,
  groupLabel,
  groupsOf,
  headOfGroup,
  resplit,
  splitOfRules,
  splitOptionsOf
} from './lineSplit';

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
  /** A narrow column (the reception aside): the toggle under the name, tighter rows. */
  compact?: boolean;
  /** How the line is split, when the parent keeps it (to show it elsewhere); else kept here. */
  split?: LineSplit;
  onSplitChange?: (split: LineSplit) => void;
}

const headText = (head: number | null | undefined) => (head != null ? `${head} cab.` : null);

/**
 * One category line of the troop: where its animals go. The line goes whole to one batch
 * ("Juntos"), or is split into groups — by sex (a line of both sexes in a troop of both), by breed
 * (a line of several breeds), or by both — each group to its own batch, with its head when the
 * purchase says it. A caravan goes to the batch of its group; one without its breed, to transit.
 */
export const DistributionLineRow: React.FC<DistributionLineRowProps> = ({
  line,
  composition,
  rules,
  batches,
  batchNames,
  onChange,
  emptyLabel,
  compact = false,
  split: splitProp,
  onSplitChange
}) => {
  const options = splitOptionsOf(line, composition);
  // Kept apart from the rules: a line can be split before any batch is chosen for its groups.
  const [ownSplit, setOwnSplit] = useState<LineSplit>(() => splitOfRules(rules));
  const wanted = splitProp ?? ownSplit;
  const split = options.includes(wanted) ? wanted : 'NONE';
  const groups = groupsOf(line, split);

  const setSplit = (next: LineSplit) => {
    setOwnSplit(next);
    onSplitChange?.(next);
    onChange(resplit(line, rules, next));
  };

  const setGroup = (group: LineGroup, batchId: number | null) => {
    const others = rules.filter((r) => !((r.breed_position ?? null) === group.breed && r.sex_scope === group.scope));

    onChange(
      batchId == null
        ? others
        : [...others, { category_position: line.position, breed_position: group.breed, sex_scope: group.scope, destination_batch_id: batchId }]
    );
  };

  const field = (group: LineGroup) => {
    const value = batchOfGroup(rules, group);

    return (
      <DestinationBatchField
        variant="button"
        emptyLabel={emptyLabel}
        label={groupLabel(line, group)}
        value={value}
        batches={batches}
        subtitle={ruleLabel(line, group.scope, group.breed)}
        fallbackName={value != null ? batchNames[value] : null}
        onChange={(batchId) => setGroup(group, batchId)}
      />
    );
  };

  // At a reception the purchase line already says the head bought: the caption is this DTE's only.
  const caption = line.headLabel ?? (line.purchaseLabel ? null : headText(line.headCount));
  const toggle = options.length > 1 && (
    <ToggleButtonGroup
      exclusive
      size="small"
      fullWidth={compact}
      value={split}
      onChange={(_, next: LineSplit | null) => next && setSplit(next)}
      aria-label={`Cómo separar ${line.categoryName}`}
      sx={{
        flexShrink: 0,
        '& .MuiToggleButton-root': {
          textTransform: 'none',
          fontWeight: 600,
          py: 0.25,
          px: compact ? 0.5 : 1.25,
          fontSize: compact ? 'min' : 'support',
          whiteSpace: 'nowrap'
        }
      }}
    >
      {options.map((option) => (
        <ToggleButton key={option} value={option}>
          {LINE_SPLIT_LABEL[option]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );

  const name = (
    <Box sx={{ minWidth: 0 }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
        {!compact && (
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 22,
              height: 22,
              px: 0.5,
              borderRadius: '6px',
              bgcolor: 'action.hover',
              fontVariantNumeric: 'tabular-nums',
              fontWeight: 600,
              fontSize: 'min',
              color: 'text.secondary',
              flexShrink: 0
            }}
          >
            {line.position}
          </Box>
        )}
        <Typography noWrap sx={{ fontWeight: 600, fontSize: compact ? 'data' : 'data', lineHeight: 1.25 }}>
          {line.categoryName}
        </Typography>
        {caption && (
          <Typography component="span" variant="caption" color="text.secondary" noWrap sx={{ fontWeight: line.headLabel ? 600 : 500 }}>
            {caption}
          </Typography>
        )}
      </Stack>
      {line.purchaseLabel && (
        <Typography variant="caption" color="text.secondary" component="div" noWrap title={line.purchaseLabel} sx={{ lineHeight: 1.3 }}>
          {line.purchaseLabel}
        </Typography>
      )}
    </Box>
  );

  // Joined, the line and its batch share one row; split, each group has its own under the name.
  const rowSx = {
    display: 'grid',
    gridTemplateColumns: compact ? '108px minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 240px)',
    columnGap: compact ? 1.5 : 2,
    alignItems: 'center'
  };

  return (
    <Box>
      {compact ? (
        <>
          {split === 'NONE' ? (
            <Box sx={rowSx}>
              {name}
              {field(groups[0])}
            </Box>
          ) : (
            name
          )}
          {toggle && <Box sx={{ mt: 1 }}>{toggle}</Box>}
        </>
      ) : (
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5} useFlexGap flexWrap="wrap">
          {name}
          {toggle}
        </Stack>
      )}

      {(!compact || split !== 'NONE') && (
        <Stack spacing={0.85} sx={{ mt: compact ? 1 : 1.25 }}>
          {groups.map((group) => (
            <Box key={`${group.breed ?? 0}-${group.scope}`} sx={rowSx}>
              <Stack direction="row" spacing={1} alignItems="baseline" sx={{ minWidth: 0, pl: compact ? 1.5 : 0.5 }}>
                <Typography noWrap variant="body2" title={groupLabel(line, group)} sx={{ fontSize: 'support', color: split === 'NONE' ? 'text.secondary' : 'text.primary', fontWeight: split === 'NONE' ? 500 : 600 }}>
                  {split === 'NONE' ? 'Toda la categoría' : groupLabel(line, group)}
                </Typography>
                {!compact && split !== 'NONE' && (
                  <Typography component="span" variant="caption" color="text.secondary" noWrap>
                    {headText(headOfGroup(line, group))}
                  </Typography>
                )}
              </Stack>
              {field(group)}
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default DistributionLineRow;
