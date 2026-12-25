import React from 'react';
import { TableCell, Stack, Avatar, Box, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Batch } from '@/core/batches/domain/entities/Batch';

interface WeaningBatchIdentityCellProps {
  batch: Batch;
  isDark: boolean;
  bodyCellStyle: Record<string, any>;
  onOpenDetailDrawer: (batch: Batch) => void;
}

export const WeaningBatchIdentityCell: React.FC<WeaningBatchIdentityCellProps> = ({
  batch,
  bodyCellStyle,
  onOpenDetailDrawer,
}) => {
  return (
    <TableCell sx={{ ...bodyCellStyle, minWidth: 230 }}>
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Avatar
          variant="rounded"
          sx={{
            width: 34,
            height: 34,
            bgcolor: 'background.default',
            color: 'primary.main',
            border: '1px solid',
            borderColor: 'primary.main',
            borderRadius: '6px',
          }}
        >
          <FuseSvgIcon size={18}>heroicons-outline:clock</FuseSvgIcon>
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            onClick={() => onOpenDetailDrawer(batch)}
            sx={{
              fontWeight: 600,
              fontSize: 'support',
              color: 'text.primary',
              cursor: 'pointer',
              '&:hover': { color: 'primary.main', textDecoration: 'underline' },
            }}
          >
            {batch.name}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min', display: 'block' }}>
            Lote #{batch.id} {batch.farm_name ? `• ${batch.farm_name}` : ''}
          </Typography>
        </Box>
      </Stack>
    </TableCell>
  );
};

export default WeaningBatchIdentityCell;
