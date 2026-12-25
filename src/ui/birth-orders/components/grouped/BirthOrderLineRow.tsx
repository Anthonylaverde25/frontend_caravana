import StatusTag from '@/components/status-tag/StatusTag';
import React from 'react';
import { Chip, TableCell, TableRow, Typography } from '@mui/material';
import type { BirthOrderAnimal } from '@/features/birth-orders/types';
import { BIRTH_LINE_STATUS, birthLineResult } from '../detail/BirthOrderRollTable';
import { dueLabel, formatDate, stageLabel } from '../birthOrderFormat';
import { useGroupedOrderStyles } from './useGroupedOrderStyles';

interface BirthOrderLineRowProps {
  animal: BirthOrderAnimal;
  position: number;
  isZebra: boolean;
  onOpen: () => void;
}

/** One female of the order: when she was due, where the line stands and the calf it left. */
export const BirthOrderLineRow: React.FC<BirthOrderLineRowProps> = ({ animal, position, isZebra, onOpen }) => {
  const { bodyCell, captionText, zebraBg } = useGroupedOrderStyles();
  const status = BIRTH_LINE_STATUS[animal.status];
  const hasCalf = animal.calf_caravan_id != null;
  const rowBg = animal.status === 'OVERDUE' ? 'tone.danger.soft' : isZebra ? zebraBg : 'inherit';

  return (
    <TableRow hover onClick={onOpen} sx={{ cursor: 'pointer', bgcolor: rowBg, transition: 'background-color 0.15s ease' }}>
      <TableCell sx={{ ...bodyCell, textAlign: 'center', color: 'text.secondary', fontSize: 'data', fontWeight: 600 }}>{position}</TableCell>
      <TableCell sx={bodyCell}>
        <Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: 'primary.main', fontSize: 'data', lineHeight: 1.1 }}>
          #{animal.identification ?? animal.caravan_id}
        </Typography>
        <Typography variant="caption" sx={captionText}>
          {animal.category_label ?? ''}
          {animal.unplanned ? ' · fuera de la orden' : ''}
        </Typography>
      </TableCell>
      <TableCell sx={{ ...bodyCell, fontSize: 'data', whiteSpace: 'nowrap' }}>
        {dueLabel(animal.estimated_due_date)}
        <Typography variant="caption" sx={captionText}>
          {stageLabel(animal.gestation_stage)}
        </Typography>
      </TableCell>
      <TableCell sx={bodyCell}>
        <StatusTag tone={status.tone}>{status.label}</StatusTag>
      </TableCell>
      <TableCell sx={{ ...bodyCell, fontSize: 'data', maxWidth: 260 }}>{birthLineResult(animal)}</TableCell>
      <TableCell sx={bodyCell}>
        {hasCalf && animal.calf_sex ? (
          <Chip
            size="small"
            label={animal.calf_sex === 'M' ? 'Macho' : 'Hembra'}
            color={animal.calf_sex === 'M' ? 'info' : 'secondary'}
            variant="outlined"
            sx={{ fontWeight: 600, fontSize: 'min', height: 22 }}
          />
        ) : (
          '-'
        )}
      </TableCell>
      <TableCell sx={{ ...bodyCell, fontSize: 'data' }}>{hasCalf ? (animal.calf_batch_name ?? '-') : '-'}</TableCell>
      <TableCell sx={{ ...bodyCell, fontSize: 'data', borderRight: 0, whiteSpace: 'nowrap' }}>
        {animal.event_date ? formatDate(animal.event_date) : '-'}
      </TableCell>
    </TableRow>
  );
};

export default BirthOrderLineRow;
