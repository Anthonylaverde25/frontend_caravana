import { useMemo, useState, type ReactNode } from 'react';
import { Box, Button, Dialog, DialogContent, IconButton, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import { servedBatchIds, useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import { isPlannedNatural } from '@/ui/work-templates/templates/lser01/useLser01Order';

interface Lser01SheetButtonProps {
  batchId: number;
  /** Custom trigger (e.g. a section action on the batch page); defaults to an outlined button. */
  renderTrigger?: (open: () => void, label: string) => ReactNode;
}

/**
 * LSER-01 from a batch (Potreros 2.8): the sheet starts a planned order, so the button prints the
 * batch's planned order or, when there is none, offers to plan the service first.
 */
export default function Lser01SheetButton({ batchId, renderTrigger }: Lser01SheetButtonProps) {
  const navigate = useNavigate();
  const { data: orders = [] } = useServiceOrders();
  // A planned order is not "unclosed", so the batch does not carry it: look it up among the
  // planned natural services that serve this batch.
  const plannedOrder = useMemo(
    () => orders.find((order) => isPlannedNatural(order) && servedBatchIds(order).includes(batchId)) ?? null,
    [orders, batchId]
  );
  const [askToPlan, setAskToPlan] = useState(false);

  const open = () => {
    if (plannedOrder) navigate(`/work-templates/LSER-01?orderId=${plannedOrder.id}`);
    else setAskToPlan(true);
  };

  const label = plannedOrder ? `Planilla de inicio ${plannedOrder.code} (LSER-01)` : 'Planilla de inicio (LSER-01)';

  return (
    <>
      {renderTrigger ? (
        renderTrigger(open, label)
      ) : (
        <Button
          variant="outlined"
          size="small"
          startIcon={<FuseSvgIcon size={18}>heroicons-outline:printer</FuseSvgIcon>}
          onClick={open}
          sx={{ fontWeight: 600, textTransform: 'none', borderRadius: '6px' }}
        >
          {label}
        </Button>
      )}

      <Dialog
        open={askToPlan}
        onClose={() => setAskToPlan(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
      >
        <Box sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}>
            Planilla de inicio de servicio
          </Typography>
          <IconButton onClick={() => setAskToPlan(false)} sx={{ color: 'primary.main' }}>
            <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
          </IconButton>
        </Box>
        <DialogContent sx={{ px: 3, py: 2 }}>
          <Typography variant="body2" color="text.secondary">
            La planilla LSER-01 se imprime desde una orden de servicio planificada: trae los lotes, el potrero y los toros
            de la orden, y al escanearla la inicia. Este lote no tiene una orden planificada.
          </Typography>
        </DialogContent>
        <Box sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button variant="text" onClick={() => setAskToPlan(false)} sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate(`/gestation/services/conventional?batchId=${batchId}&issue=1`)}
            sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}
          >
            Planificar servicio
          </Button>
        </Box>
      </Dialog>
    </>
  );
}
