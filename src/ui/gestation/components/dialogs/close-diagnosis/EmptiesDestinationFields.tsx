import { MenuItem, Stack, TextField } from '@mui/material';
import type { BatchOption } from '../../diagnosis-entry/DiagnosisEntryRow';
import type { EmptiesGroup } from '@/core/service-orders/domain/rules/closing';

interface EmptiesDestinationFieldsProps {
  groups: EmptiesGroup[];
  targets: Record<number, number>;
  onChange: (targets: Record<number, number>) => void;
  /** The batches that can take these females. */
  destinationsFor: (femaleIds: number[]) => BatchOption[];
}

/**
 * Where the final empties go, one field per served batch they are still in (Potreros H3): the
 * empties of "Vientres 1" and of the heifers are decided apart. Empty = they stay in their batch.
 */
export default function EmptiesDestinationFields({ groups, targets, onChange, destinationsFor }: EmptiesDestinationFieldsProps) {
  const set = (batchId: number, value: string) => {
    const next = { ...targets };
    if (value === '') delete next[batchId];
    else next[batchId] = Number(value);
    onChange(next);
  };

  return (
    <Stack spacing={1.5}>
      {groups.map((group) => (
        <TextField
          key={group.batchId}
          select
          SelectProps={{ displayEmpty: true }}
          fullWidth
          variant="filled"
          label={`Vacías que siguen en ${group.batchName} (${group.femaleIds.length})`}
          InputLabelProps={{ shrink: true }}
          value={targets[group.batchId] ?? ''}
          onChange={(e) => set(group.batchId, e.target.value)}
          sx={{ bgcolor: 'action.hover' }}
        >
          <MenuItem value=""><em>Quedan en {group.batchName}</em></MenuItem>
          {destinationsFor(group.femaleIds).map((batch) => (
            <MenuItem key={batch.id} value={batch.id}>Salen a: {batch.name}</MenuItem>
          ))}
        </TextField>
      ))}
    </Stack>
  );
}
