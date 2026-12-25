import { Button } from '@mui/material';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import GestationSidePanel from './GestationSidePanel';

interface GestationQuickActionsProps {
  canSeeServices: boolean;
  canSeeTransfers: boolean;
}

/** Shortcuts to the screens where the work is done; only those the member can open. */
export default function GestationQuickActions({ canSeeServices, canSeeTransfers }: GestationQuickActionsProps) {
  const navigate = useNavigate();

  const actions = [
    {
      label: 'Registrar Nuevo Tacto',
      icon: 'heroicons-outline:plus',
      path: '/gestation/services/conventional',
      isVisible: canSeeServices
    },
    {
      label: 'Movimiento de Lote Gestante',
      icon: 'heroicons-outline:arrows-right-left',
      path: '/transfer-orders',
      isVisible: canSeeTransfers
    }
  ].filter((action) => action.isVisible);

  if (actions.length === 0) return null;

  return (
    <GestationSidePanel
      title="Acciones Rápidas"
      icon="heroicons-outline:bolt"
      iconColor="primary.main"
      spacing={1.5}
    >
      {actions.map((action) => (
        <Button
          key={action.path}
          fullWidth
          variant="outlined"
          color="primary"
          startIcon={<FuseSvgIcon size={18}>{action.icon}</FuseSvgIcon>}
          onClick={() => navigate(action.path)}
          sx={{
            textTransform: 'none',
            justifyContent: 'flex-start',
            py: 1,
            fontWeight: 600,
            borderRadius: '4px',
            fontSize: 'support'
          }}
        >
          {action.label}
        </Button>
      ))}
    </GestationSidePanel>
  );
}
