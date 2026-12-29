import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import {
  ServiceOrder,
  useRecordServiceOrderWhatsAppNotification,
} from '@/features/gestation/hooks/useServiceOrders';
import { useServiceOrderWhatsAppShare } from '@/features/gestation/hooks/useServiceOrderWhatsAppShare';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import ShareOrderWhatsAppDialog from '@/components/orders/ShareOrderWhatsAppDialog';
import AddServiceBullDialog from '../dialogs/add-bull/AddServiceBullDialog';
import { diagnosisTrayPath } from '../tacto-start/tactoStart';
import { getServiceOrderPhase } from '../../utils/serviceOrderPhase';

interface ServiceOrderActionToolbarProps {
  order: ServiceOrder | null;
  onClose: () => void;
  onPrintSheet?: (order: ServiceOrder) => void;
  onNavigateToServiceOrders?: () => void;
  /** Opened from the diagnosis tray: the order is worked on its card, no link back. */
  inTray?: boolean;
}

/**
 * Actions of the order detail. An open order is worked in one place only, the diagnosis tray
 * (rounds, bull withdrawal, closing): here it is a single link to it, plus WhatsApp sharing.
 */
export const ServiceOrderActionToolbar: React.FC<ServiceOrderActionToolbarProps> = ({
  order,
  onClose,
  onPrintSheet,
  onNavigateToServiceOrders,
  inTray = false,
}) => {
  const navigate = useNavigate();
  const can = useCan();
  const phase = order ? getServiceOrderPhase(order) : null;
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isAddBullOpen, setIsAddBullOpen] = useState(false);
  const [waEmployeeId, setWaEmployeeId] = useState<number | null>(null);
  const recordWhatsApp = useRecordServiceOrderWhatsAppNotification();
  const whatsappShare = useServiceOrderWhatsAppShare(order?.id, waEmployeeId, isWhatsAppOpen);

  const canShare = Boolean(
    order?.can_share_whatsapp &&
      (can(Permission.BREEDING_SERVICES_WRITE) ||
        can(Permission.BREEDING_DIAGNOSIS_WRITE) ||
        can(Permission.HERD_ORDERS_EXECUTE))
  );

  // Loose bulls with their females: also the replacement an order without bulls is waiting for.
  const canAddBull = Boolean(
    order?.status === 'APPROVED' &&
      order.service_method !== 'AI' &&
      !order.is_controlled_service &&
      !order.bulls_left_alone &&
      can(Permission.BREEDING_SERVICES_WRITE)
  );

  const openWhatsApp = () => {
    setWaEmployeeId(order?.assignee?.id ?? null);
    setIsWhatsAppOpen(true);
  };

  return (
    <>
      <Box
        sx={{
          p: 2,
          borderTop: (theme) => `1px solid ${theme.palette.divider}`,
          backgroundColor: (theme) => theme.palette.background.default,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        {order && phase?.isOpen && !inTray && (
          <Button
            variant="contained"
            onClick={() => navigate(diagnosisTrayPath(order.id))}
            fullWidth
            startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
            sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600, py: 1, boxShadow: 2 }}
          >
            {`Trabajar en bandeja de tacto · ${phase.label}`}
          </Button>
        )}

        {canAddBull && (
          <Button
            variant="outlined"
            onClick={() => setIsAddBullOpen(true)}
            fullWidth
            startIcon={<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>}
            sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
          >
            Agregar toro
          </Button>
        )}

        {order && canShare && (
          <Button
            variant="outlined"
            color="success"
            onClick={openWhatsApp}
            fullWidth
            startIcon={<FuseSvgIcon size={16}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>}
            sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
          >
            Enviar por WhatsApp
          </Button>
        )}

        {/* Secondary Actions Row */}
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'space-between' }}>
          {onNavigateToServiceOrders && (
            <Button
              variant="outlined"
              onClick={onNavigateToServiceOrders}
              fullWidth
              sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
              startIcon={<FuseSvgIcon size={16}>lucide:external-link</FuseSvgIcon>}
            >
              Ver en Órdenes
            </Button>
          )}

          {onPrintSheet && order ? (
            <Button
              variant="outlined"
              color="primary"
              onClick={() => onPrintSheet(order)}
              fullWidth
              sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
              startIcon={<FuseSvgIcon size={18}>lucide:printer</FuseSvgIcon>}
            >
              Imprimir Hoja
            </Button>
          ) : (
            <Button
              variant="outlined"
              onClick={onClose}
              fullWidth
              sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
            >
              Cerrar Detalle
            </Button>
          )}
        </Box>
      </Box>

      {order && isAddBullOpen && <AddServiceBullDialog order={order} onClose={() => setIsAddBullOpen(false)} />}

      {order && (
        <ShareOrderWhatsAppDialog
          open={isWhatsAppOpen}
          subtitle={`Orden de servicio ${order.code}`}
          employeeId={waEmployeeId}
          onEmployeeChange={setWaEmployeeId}
          share={whatsappShare}
          onSent={(employeeId) => recordWhatsApp.mutate({ id: order.id, employee_id: employeeId })}
          onClose={() => setIsWhatsAppOpen(false)}
        />
      )}
    </>
  );
};

export default ServiceOrderActionToolbar;
