import { TableCell, TextField } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { DiagnosisEntryValue } from '@/core/service-orders/domain/rules/diagnosisEntry';

interface DiagnosisNoteCellProps {
  value: DiagnosisEntryValue;
  onChange: (patch: Partial<DiagnosisEntryValue>) => void;
}

/** Nota: only of a female without diagnosis, and required when her reason is "Otro". */
export default function DiagnosisNoteCell({ value, onChange }: DiagnosisNoteCellProps) {
  const { cellSx, inputSx } = useGridCellStyles();
  const notDiagnosed = value.result === 'NOT_DIAGNOSED';

  return (
    <TableCell sx={cellSx}>
      <TextField
        fullWidth
        disabled={!notDiagnosed}
        placeholder={notDiagnosed ? (value.not_diagnosed_reason === 'OTHER' ? 'Obligatoria' : 'Opcional') : ''}
        value={notDiagnosed ? value.not_diagnosed_notes : ''}
        onChange={(e) => onChange({ not_diagnosed_notes: e.target.value })}
        sx={inputSx}
      />
    </TableCell>
  );
}
