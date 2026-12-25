import { Box, Checkbox, TableCell, TableRow, Typography } from '@mui/material';
import type { DiagnosisFemale } from '@/features/gestation/hooks/useServiceOrders';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { verdictChip } from '@/ui/gestation/utils/reproductiveVerdict';
import DiagnosisResultToggle from './DiagnosisResultToggle';
import DiagnosisPregnancyCells from './DiagnosisPregnancyCells';
import DiagnosisExitCells from './DiagnosisExitCells';
import { previousVerdictNotices } from './previousVerdictNotices';
import { type DiagnosisEntryValue, type EntryResult, stillExposedOn } from '@/core/service-orders/domain/rules/diagnosisEntry';

export interface BatchOption {
  id: number;
  name: string;
  batch_type_id?: number | null;
}

interface DiagnosisEntryRowProps {
  female: DiagnosisFemale;
  value: DiagnosisEntryValue;
  selected: boolean;
  problem?: string;
  bulls: { id: number; identification: string }[];
  soleBull: { id: number; identification: string } | null;
  emptyDestinations: BatchOption[];
  /** Every batch the order serves (Potreros P17). */
  serviceBatchIds: number[];
  allowNotDiagnosed: boolean;
  roundDate: string;
  onToggleSelected: () => void;
  onResult: (result: EntryResult) => void;
  onChange: (patch: Partial<DiagnosisEntryValue>) => void;
}

/**
 * One female of the tacto sheet, in the spreadsheet look of the bulk birth entry: every value in
 * its own bordered cell, the cells that do not apply to the result disabled, and a problem drawn
 * as an inset ring on the result with its message under it; the notices of the previous verdict
 * are told by the last cell.
 */
export default function DiagnosisEntryRow({
  female,
  value,
  selected,
  problem,
  bulls,
  soleBull,
  emptyDestinations,
  serviceBatchIds,
  allowNotDiagnosed,
  roundDate,
  onToggleSelected,
  onResult,
  onChange,
}: DiagnosisEntryRowProps) {
  const { cellSx, indexSx, zebraBg, selectedBg, errorRing } = useGridCellStyles();
  const current = verdictChip(female);
  const notices = previousVerdictNotices(female, value.result, roundDate);
  const inServiceBatch = female.current_batch_id !== null && serviceBatchIds.includes(female.current_batch_id);
  // Closing the order decides where the non-pregnant go; a round asks an exposed empty to leave.
  const mustLeave = !allowNotDiagnosed && stillExposedOn(female, roundDate);

  return (
    <TableRow
      sx={{
        '&:nth-of-type(even)': { bgcolor: zebraBg },
        ...(selected && { bgcolor: `${selectedBg} !important` }),
      }}
    >
      <TableCell align="center" sx={{ ...indexSx, width: 44 }}>
        <Checkbox size="small" checked={selected} onChange={onToggleSelected} />
      </TableCell>

      <SheetGridTagCell
        tag={female.identification}
        caption={
          <Box component="span" sx={{ fontWeight: 600, color: current.color === 'default' ? 'text.secondary' : `${current.color}.main` }}>
            {current.label}
          </Box>
        }
      />

      <TableCell sx={{ ...cellSx, px: 1, ...(problem ? errorRing : {}) }}>
        <DiagnosisResultToggle value={value.result} onChange={onResult} allowNotDiagnosed={allowNotDiagnosed} />
        {problem && (
          <Typography variant="caption" sx={{ display: 'block', color: 'error.main', fontWeight: 600, mt: 0.25 }}>
            {problem}
          </Typography>
        )}
      </TableCell>

      <DiagnosisPregnancyCells
        value={value}
        onChange={onChange}
        candidates={female.sire_candidates ?? bulls.map((b) => ({ type: 'caravan' as const, id: b.id, semen_sire_id: null, identification: b.identification }))}
        soleBull={soleBull}
        confirmedSireId={female.confirmed_sire_id ?? null}
        confirmedSireLabel={female.confirmed_sire_label ?? null}
        suggestedSire={female.suggested_sire ?? null}
      />
      <DiagnosisExitCells value={value} onChange={onChange} emptyDestinations={emptyDestinations} inServiceBatch={inServiceBatch} mustLeave={mustLeave} />

      <SheetGridStatusCell error={problem} warning={notices.warning} info={notices.info} />
    </TableRow>
  );
}
