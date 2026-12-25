import React from 'react';
import { TableRow, TableCell, Typography, Chip, alpha, useTheme } from '@mui/material';
import { Batch } from '@/core/batches/domain/entities/Batch';

import { WeaningBatchIdentityCell } from './cells/WeaningBatchIdentityCell';
import { WeaningBatchSexDistCell } from './cells/WeaningBatchSexDistCell';
import { WeaningBatchWeightCell } from './cells/WeaningBatchWeightCell';
import { WeaningBatchActionsCell } from './cells/WeaningBatchActionsCell';

interface WeaningBatchTableRowProps {
  batch: Batch;
  index: number;
  stats: { total: number; males: number; females: number };
  onViewCaravans: (batchId: number) => void;
  onOpenDetailDrawer: (batch: Batch) => void;
}

export const WeaningBatchTableRow: React.FC<WeaningBatchTableRowProps> = ({
  batch,
  index,
  stats,
  onViewCaravans,
  onOpenDetailDrawer,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isEven = index % 2 === 1;

  const zebraBg = alpha(theme.palette.text.primary, 0.02);

  const bodyCellStyle = {
    px: 1.5,
    py: 1.25,
    borderRight: '1px solid',
    borderBottom: '1px solid',
    borderColor: 'divider',
  };

  const isActive = batch.isActive();
  const knowsToEat = batch.knows_to_eat;
  const age = batch.age_in_months;
  const createdDate = batch.created_at ? batch.created_at.split(' ')[0] : '-';

  return (
    <TableRow
      hover
      sx={{
        bgcolor: isEven ? zebraBg : 'inherit',
        transition: 'background-color 0.15s ease',
      }}
    >
      {/* Index */}
      <TableCell sx={{ ...bodyCellStyle, width: 44, textAlign: 'center', color: 'text.secondary', fontSize: 'data' }}>
        {index + 1}
      </TableCell>

      {/* 1. Batch Identity */}
      <WeaningBatchIdentityCell
        batch={batch}
        isDark={isDark}
        bodyCellStyle={bodyCellStyle}
        onOpenDetailDrawer={onOpenDetailDrawer}
      />

      {/* 2. Total Calves */}
      <TableCell sx={{ ...bodyCellStyle, width: 90, textAlign: 'center' }}>
        <Typography sx={{ fontWeight: 600, fontSize: 'data', color: 'primary.main' }}>
          {stats.total}
        </Typography>
      </TableCell>

      {/* 3. Sex Distribution */}
      <WeaningBatchSexDistCell
        males={stats.males}
        females={stats.females}
        isDark={isDark}
        bodyCellStyle={bodyCellStyle}
      />

      {/* 4. Weight */}
      <WeaningBatchWeightCell
        batch={batch}
        isDark={isDark}
        bodyCellStyle={bodyCellStyle}
      />

      {/* 5. Knows to Eat */}
      <TableCell sx={{ ...bodyCellStyle, minWidth: 125, textAlign: 'center' }}>
        <Chip
          label={knowsToEat ? 'Sabe Comer' : 'Sin Batea'}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: 'min',
            height: 22,
            borderRadius: '4px',
            bgcolor: knowsToEat
              ? 'tone.done.soft'
              : 'action.hover',
            color: knowsToEat
              ? 'tone.done.main'
              : 'text.secondary',
            border: '1px solid',
            borderColor: knowsToEat
              ? 'tone.done.main'
              : 'transparent',
          }}
        />
      </TableCell>

      {/* 6. Approximate Age */}
      <TableCell sx={{ ...bodyCellStyle, minWidth: 100, textAlign: 'center' }}>
        <Typography variant="body2" sx={{ fontSize: 'support', color: 'text.secondary' }}>
          {age ? `${age} m` : '6-8 m'}
        </Typography>
      </TableCell>

      {/* 7. Creation Date */}
      <TableCell sx={{ ...bodyCellStyle, minWidth: 105, textAlign: 'center' }}>
        <Typography variant="caption" sx={{ fontSize: 'min', color: 'text.secondary' }}>
          {createdDate}
        </Typography>
      </TableCell>

      {/* 8. Status */}
      <TableCell sx={{ ...bodyCellStyle, width: 100, textAlign: 'center' }}>
        <Chip
          label={isActive ? 'Activo' : 'Cerrado'}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: 'min',
            height: 22,
            borderRadius: '4px',
            bgcolor: isActive
              ? 'tone.done.soft'
              : 'action.hover',
            color: isActive
              ? 'tone.done.main'
              : 'text.secondary',
            border: '1px solid',
            borderColor: isActive
              ? 'tone.done.main'
              : 'transparent',
          }}
        />
      </TableCell>

      {/* 9. Actions */}
      <WeaningBatchActionsCell
        batch={batch}
        isDark={isDark}
        bodyCellStyle={bodyCellStyle}
        onViewCaravans={onViewCaravans}
        onOpenDetailDrawer={onOpenDetailDrawer}
      />
    </TableRow>
  );
};

export default WeaningBatchTableRow;
