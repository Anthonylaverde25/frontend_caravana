import { Button, CircularProgress } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { usePendingPaternities } from '@/features/paternity/hooks/usePendingPaternities';
import PaternityPanel from '../components/paternity/PaternityPanel';
import { usePaternityState } from '../components/paternity/usePaternityState';
import { usePaternitySubmit } from '../components/paternity/usePaternitySubmit';

/**
 * "Paternidad pendiente" Standalone View: wrapper around PaternityPanel.
 */
export default function PaternityView() {
  const { data: calves = [], isLoading } = usePendingPaternities();
  const state = usePaternityState();
  const { submit, isSaving } = usePaternitySubmit(state);

  return (
    <ViewLayout
      title="Paternidad pendiente"
      subtitle="Crías nacidas de un servicio con más de un toro, o sin padre confirmado: elegí el padre entre los toros que estuvieron con la madre y cómo se identificó."
      actions={
        <Button
          variant="contained"
          disabled={isSaving}
          onClick={submit}
          startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : <FuseSvgIcon size={18}>heroicons-outline:check</FuseSvgIcon>}
          sx={{ px: 3.5, fontWeight: 700, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
        >
          Confirmar {state.chosenCount} paternidad(es)
        </Button>
      }
    >
      <PaternityPanel state={state} calves={calves} isLoading={isLoading} />
    </ViewLayout>
  );
}
