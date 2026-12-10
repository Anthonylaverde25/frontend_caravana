import React from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useLser01Header } from './Lser01HeaderContext';
import { useLser01Order } from './useLser01Order';
import { orderBatchLabel } from '@/features/gestation/hooks/useServiceOrders';

interface Lser01ConfigDrawerProps {
  open: boolean;
  onClose: () => void;
}

const sectionTitleSx = {
  fontWeight: 800,
  color: '#0f172a',
  fontSize: '0.85rem',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
} as const;

/**
 * Picks the planned natural order the LSER-01 sheet starts (Potreros 2.8). Batches, paddock, bulls
 * and females come from the order: change them in the order, not here.
 */
export const Lser01ConfigDrawer: React.FC<Lser01ConfigDrawerProps> = ({ open, onClose }) => {
  const { header, setHeaderField, resetHeader } = useLser01Header();
  const { plannedOrders, order, batches, bullTags, females, isLoading } = useLser01Order(header.service_order_id);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 0, bgcolor: '#ffffff', boxSizing: 'border-box' } }}
    >
      <Box sx={{ p: 2.5, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f8fafc' }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ p: 1, borderRadius: '6px', bgcolor: '#0f172a', color: '#ffffff', display: 'flex' }}>
            <TuneIcon fontSize="small" />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0f172a', fontSize: '1rem' }}>
              Configuración LSER-01
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 500 }}>
              Inicio de una orden de servicio planificada
            </Typography>
          </Box>
        </Stack>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="subtitle2" sx={sectionTitleSx}>1. Orden planificada</Typography>
          <Autocomplete
            options={plannedOrders}
            loading={isLoading}
            value={plannedOrders.find((o) => o.id === header.service_order_id) ?? null}
            getOptionLabel={(option) => `${option.code} · ${orderBatchLabel(option)}`}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={(_, value) => setHeaderField('service_order_id', value?.id ?? null)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Orden de servicio natural planificada"
                size="small"
                helperText={
                  order
                    ? `${batches.map((b) => b.name).join(' + ')} · ${bullTags.length} toro(s) · ${females.length} vientre(s) se imprimen`
                    : `${plannedOrders.length} orden(es) planificada(s) de monta natural`
                }
              />
            )}
          />
        </Box>

        <Divider sx={{ borderColor: '#e2e8f0' }} />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="subtitle2" sx={sectionTitleSx}>2. Manga</Typography>
          <TextField
            label="Responsable"
            size="small"
            fullWidth
            value={header.responsable}
            onChange={(e) => setHeaderField('responsable', e.target.value)}
          />
        </Box>

        <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f8fafc', borderColor: '#e2e8f0', borderRadius: '8px' }}>
          <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: '#475569', display: 'block', mb: 0.5 }}>
            Al cargar la planilla
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b', display: 'block', lineHeight: 1.4, fontSize: '0.7rem' }}>
            • Se inicia la orden planificada con la fecha y los toros anotados: los vientres no se mueven.
            <br />
            • Un vientre que no esté en un lote de la orden bloquea la carga.
            <br />
            • Un vientre de la orden que no figure en la planilla queda igualmente en servicio (aviso).
            <br />
            • Si el potrero pide una decisión (otro lote, machos enteros), se inicia desde la orden.
          </Typography>
        </Paper>
      </Box>

      <Box sx={{ p: 2.5, borderTop: '1px solid #e2e8f0', bgcolor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Button
          fullWidth
          variant="outlined"
          color="error"
          startIcon={<RestartAltIcon />}
          onClick={resetHeader}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', height: '38px', bgcolor: '#ffffff' }}
        >
          Restablecer a Planilla en Blanco
        </Button>
        <Button
          fullWidth
          variant="contained"
          disableElevation
          onClick={onClose}
          sx={{ bgcolor: '#0f172a', color: '#ffffff', fontWeight: 700, textTransform: 'none', borderRadius: '6px', height: '38px', '&:hover': { bgcolor: '#1e293b' } }}
        >
          Aplicar y Cerrar
        </Button>
      </Box>
    </Drawer>
  );
};

export default Lser01ConfigDrawer;
