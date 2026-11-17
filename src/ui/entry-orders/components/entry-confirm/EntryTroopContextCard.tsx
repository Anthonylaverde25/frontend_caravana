import React from 'react';
import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { DeclaredTroopSummary } from '../../views/useDeclaredTroop';

interface EntryTroopContextCardProps {
  summary: DeclaredTroopSummary;
  onViewDetail: () => void;
  onEdit: () => void;
}

const actionBtnSx = {
  textTransform: 'none',
  fontWeight: 600,
  fontSize: '0.78rem',
  minWidth: 0,
  px: 1,
  py: 0.35
} as const;

const StripField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600, lineHeight: 1.2 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.84rem', overflowWrap: 'anywhere' }}>
      {value}
    </Typography>
  </Box>
);

/**
 * Flush full-width "Tropa comprada" context strip shown above the confirmation split sheet.
 * Displays only provider and destination batch, with quick actions to inspect full details or edit.
 */
export const EntryTroopContextCard: React.FC<EntryTroopContextCardProps> = ({ summary, onViewDetail, onEdit }) => (
  <Box
    sx={{
      px: { xs: 2, sm: 3 },
      py: 1.5,
      borderBottom: 1,
      borderColor: 'divider',
      bgcolor: 'background.paper'
    }}
  >
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      justifyContent="space-between"
      spacing={{ xs: 1.25, sm: 2 }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={{ xs: 1, sm: 2.5 }}
        flexWrap="wrap"
        useFlexGap
        sx={{ minWidth: 0 }}
      >
        <Typography sx={{ ...sectionTitleSx, flexShrink: 0 }}>Tropa comprada</Typography>
        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
        <StripField label="Proveedor" value={summary.providerName} />
        <StripField label="Lote destino" value={summary.destinationLabel} />
      </Stack>

      <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
        <Button
          size="small"
          onClick={onViewDetail}
          startIcon={<FuseSvgIcon size={15}>heroicons-outline:eye</FuseSvgIcon>}
          sx={actionBtnSx}
        >
          Ver detalle
        </Button>
        <Button
          size="small"
          onClick={onEdit}
          startIcon={<FuseSvgIcon size={15}>heroicons-outline:pencil-square</FuseSvgIcon>}
          sx={actionBtnSx}
        >
          Editar
        </Button>
      </Stack>
    </Stack>
  </Box>
);

export default EntryTroopContextCard;
