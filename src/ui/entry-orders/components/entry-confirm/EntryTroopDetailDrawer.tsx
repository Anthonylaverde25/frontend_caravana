import React from 'react';
import { Box, Button, Chip, Divider, Drawer, IconButton, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { DeclaredTroopSummary, TroopDetailSection } from '../../views/useDeclaredTroop';

interface EntryTroopDetailDrawerProps {
  open: boolean;
  summary: DeclaredTroopSummary;
  onClose: () => void;
  onEdit: () => void;
}

const SectionBlock: React.FC<{ section: TroopDetailSection }> = ({ section }) => (
  <Box>
    <Typography sx={{ ...sectionTitleSx, mb: 1.25 }}>{section.title}</Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' }, columnGap: 2, rowGap: 1.5 }}>
      {section.items.map((item) => (
        <Box key={item.label} sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600, lineHeight: 1.3 }}>
            {item.label}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
            {item.value ?? '—'}
          </Typography>
        </Box>
      ))}
    </Box>
  </Box>
);

/**
 * Right-side drawer showing the full read-only breakdown of the declared troop ("1. Tropa comprada"),
 * organized into logical sections, with quick access to edit the purchase declaration.
 */
export const EntryTroopDetailDrawer: React.FC<EntryTroopDetailDrawerProps> = ({ open, summary, onClose, onEdit }) => (
  <Drawer
    anchor="right"
    open={open}
    onClose={onClose}
    PaperProps={{
      sx: {
        width: { xs: '100%', sm: 520 },
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper'
      }
    }}
  >
    <Box
      sx={{
        p: 2,
        px: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        borderBottom: 1,
        borderColor: 'divider'
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}>
            Tropa comprada
          </Typography>
          <Chip
            label={`${summary.headCount} ${summary.headCount === 1 ? 'cabeza' : 'cabezas'}`}
            size="small"
            variant="outlined"
            sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600, borderRadius: '6px' }}
          />
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25, overflowWrap: 'anywhere' }}>
          {summary.headline}
        </Typography>
      </Box>
      <IconButton size="small" onClick={onClose} aria-label="Cerrar detalle" sx={{ color: 'primary.main' }}>
        <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
      </IconButton>
    </Box>

    <Box sx={{ p: 3, overflowY: 'auto', flexGrow: 1 }}>
      <Stack spacing={2.5} divider={<Divider />}>
        {summary.sections.map((section) => (
          <SectionBlock key={section.title} section={section} />
        ))}

        <Box>
          <Typography sx={{ ...sectionTitleSx, mb: 1.25 }}>Observaciones</Typography>
          {summary.observations ? (
            <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px', bgcolor: 'action.hover' }}>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {summary.observations}
              </Typography>
            </Paper>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Sin observaciones declaradas.
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>

    <Box
      sx={{
        p: 2,
        px: 3,
        bgcolor: 'background.default',
        borderTop: 1,
        borderColor: 'divider',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}
    >
      <Button
        variant="text"
        onClick={onClose}
        sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
      >
        Cerrar
      </Button>
      <Button
        variant="contained"
        onClick={onEdit}
        startIcon={<FuseSvgIcon size={16}>heroicons-outline:pencil-square</FuseSvgIcon>}
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          px: 3.5,
          fontWeight: 700,
          borderRadius: '6px',
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': { bgcolor: 'primary.dark' }
        }}
      >
        Editar tropa
      </Button>
    </Box>
  </Drawer>
);

export default EntryTroopDetailDrawer;
