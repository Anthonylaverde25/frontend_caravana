import { Box, Checkbox, TableCell, TableRow, Typography } from '@mui/material';
import type { DiagnosisFemale, OrderBull } from '@/core/service-orders/domain/entities/Diagnosis';
import { PINNED_TAG_LEFT, pinnedStartSx } from '@/components/sheet-grid/pinnedStartSx';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { verdictChip } from '@/ui/gestation/utils/reproductiveVerdict';
import DiagnosisResultToggle from './DiagnosisResultToggle';
import DiagnosisPregnancyCells from './DiagnosisPregnancyCells';
import DiagnosisExitCell from './DiagnosisExitCell';
import DiagnosisNoteCell from './DiagnosisNoteCell';
import SireCandidatesCell from './SireCandidatesCell';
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
  /** Her months place the pregnancy before this service: told on the row, it never blocks. */
  conceptionNotice?: string;
  orderBulls: OrderBull[];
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
 * as an inset ring on the result with its message under it. Months earlier than the service are
 * told in the same place, in amber, to correct them while she is at the chute; the notices of the previous verdict
 * are told by the last cell.
 */
export default function DiagnosisEntryRow({
  female,
  value,
  selected,
  problem,
  conceptionNotice,
  orderBulls,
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
      <TableCell align="center" sx={{ ...indexSx, width: 44, minWidth: 44, ...pinnedStartSx(0, 1) }}>
        <Checkbox size="small" checked={selected} onChange={onToggleSelected} />
      </TableCell>

      <SheetGridTagCell
        tag={female.identification}
        sx={pinnedStartSx(PINNED_TAG_LEFT, 1, selected ? selectedBg : 'transparent')}
        caption={
          <Box component="span" sx={{ fontWeight: 600, color: current.color === 'default' ? 'text.secondary' : `${current.color}.main` }}>
            {current.label}
          </Box>
        }
      />

      <TableCell sx={{ ...cellSx, px: 1, ...((problem || conceptionNotice) && { py: 0.75 }), ...(problem ? errorRing : {}) }}>
        <DiagnosisResultToggle value={value.result} onChange={onResult} allowNotDiagnosed={allowNotDiagnosed} />
        {problem && (
          <Typography variant="caption" sx={{ display: 'block', color: 'error.main', fontWeight: 600, mt: 0.25 }}>
            {problem}
          </Typography>
        )}
        {conceptionNotice && !problem && (
          <Typography variant="caption" sx={{ display: 'block', color: 'warning.main', fontWeight: 600, mt: 0.25, maxWidth: 320, whiteSpace: 'normal' }}>
            {conceptionNotice}
          </Typography>
        )}
      </TableCell>

      <DiagnosisPregnancyCells
        value={value}
        onChange={onChange}
      />
      <DiagnosisExitCell value={value} onChange={onChange} emptyDestinations={emptyDestinations} inServiceBatch={inServiceBatch} mustLeave={mustLeave} />
      <SireCandidatesCell female={female} isPregnant={value.result === 'PREGNANT'} orderBulls={orderBulls} />
      <DiagnosisNoteCell value={value} onChange={onChange} />

      <SheetGridStatusCell error={problem} warning={notices.warning} info={notices.info} />
    </TableRow>
  );
}
