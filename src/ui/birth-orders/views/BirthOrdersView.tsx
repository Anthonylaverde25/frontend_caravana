import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from '@/components/ViewLayout';
import { useBirthOrder } from '@/features/birth-orders/hooks/useBirthOrder';
import { useBirthOrdersWithRoll } from '@/features/birth-orders/hooks/useBirthOrders';
import type { BirthOrderSummary } from '@/features/birth-orders/types';
import { useListingLayout } from '@/components/data-table/useListingLayout';
import ListingSkeleton from '@/components/data-table/ListingSkeleton';
import BirthOrdersTablePanel from '../components/table/BirthOrdersTablePanel';
import BirthOrdersToolbar from '../components/BirthOrdersToolbar';
import ExecuteBirthOrderDialog from '../components/execute/ExecuteBirthOrderDialog';
import { useBirthOrderFilters } from '../components/useBirthOrderFilters';
import BirthOrderGroupCard from '../components/grouped/BirthOrderGroupCard';
import BirthOrderDetailDrawer from '../components/BirthOrderDetailDrawer';
import BirthOrderIssueDialog from '../components/BirthOrderIssueDialog';
import BirthOrderStartDialog from '../components/start/BirthOrderStartDialog';
import RegisterBirthsDialog from '../components/register/RegisterBirthsDialog';
import { emptyBirthHeader, type BirthOrderStart } from '@/core/birth-orders/domain/entities/BirthOrderStart';

/**
 * Every birth order of the company, in every state, and the two ways a calving season is loaded:
 * ordered before the rounds ("Nueva orden de parición") or registered after the calvings
 * ("Registrar partos"). The orders read grouped (order → batch → its
 * females, as "Asignar a lote propio") or as a table (`?layout=list` for the first).
 *
 * `?orderId=` opens an order directly, which is how the scan links here. On `/new` and `/register`
 * (`starting`) the list sits under the full-screen dialog: a new order preselects the pregnant
 * females of `?batchId=`; a registration is scoped to that batch, or covers every batch without it.
 */
export const BirthOrdersView: React.FC<{ starting?: 'order' | 'register' }> = ({ starting }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: orders = [], isLoading, isError } = useBirthOrdersWithRoll();
  const filtersState = useBirthOrderFilters(orders);
  const { visible } = filtersState;
  const [layout] = useListingLayout();
  const [toIssue, setToIssue] = useState<BirthOrderSummary | null>(null);
  // «Registrar recorrida» from a row: the order is read in full, then its round opens.
  const [executingId, setExecutingId] = useState<number | null>(null);
  const { data: executing } = useBirthOrder(executingId);
  const [isStarting, setIsStarting] = useState(starting === 'order');

  useEffect(() => {
    if (starting === 'order') setIsStarting(true);
  }, [starting]);

  const openedId = Number(searchParams.get('orderId')) || null;
  const batchId = Number(searchParams.get('batchId')) || null;

  const initial = useMemo<BirthOrderStart | null>(() => {
    const state = location.state as BirthOrderStart | null;

    if (state?.motherIds) return state;

    return batchId ? { orderId: null, orderCode: null, motherIds: [], header: emptyBirthHeader(), batchId } : null;
  }, [location.state, batchId]);

  const setOpened = (id: number | null) => {
    const next = new URLSearchParams(searchParams);

    if (id == null) next.delete('orderId');
    else next.set('orderId', String(id));

    setSearchParams(next, { replace: true });
  };

  return (
    <ViewLayout
      title="Órdenes de Parición"
      subtitle="Todas las órdenes PAR-01: las que se emiten antes de las recorridas y los partos registrados después del hecho. La cría nace en el lote de su madre."
      actions={
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            onClick={() => navigate('/birth-orders/register')}
            startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 2 }}
          >
            Registrar partos
          </Button>
          <Button
            variant="contained"
            disableElevation
            onClick={() => navigate('/birth-orders/new')}
            startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 2.5 }}
          >
            Nueva orden de parición
          </Button>
        </Stack>
      }
    >
      {isLoading && layout === 'table' ? (
        <ListingSkeleton />
      ) : layout === 'table' && orders.length > 0 ? (
        <BirthOrdersTablePanel
          orders={orders}
          filtersState={filtersState}
          onOpen={(order) => setOpened(order.id)}
          onIssue={setToIssue}
          onExecute={(order) => setExecutingId(order.id)}
        />
      ) : (
        <>
          <BirthOrdersToolbar
            search={filtersState.search}
            onSearch={filtersState.setSearch}
            status={filtersState.status}
            onStatus={filtersState.setStatus}
            counts={filtersState.counts}
            overdueOnly={filtersState.overdueOnly}
            onToggleOverdue={filtersState.toggleOverdue}
            withOverdue={filtersState.withOverdue}
          />

          <Box>
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress size={28} />
              </Box>
            ) : isError ? (
              <Alert severity="error" sx={{ borderRadius: '6px' }}>
                No se pudieron cargar las órdenes de parición.
              </Alert>
            ) : visible.length === 0 ? (
              <Box sx={{ py: 8, textAlign: 'center' }}>
                <FuseSvgIcon size={36} color="disabled">
                  heroicons-outline:clipboard-document-list
                </FuseSvgIcon>
                <Typography variant="body1" sx={{ fontWeight: 600, mt: 1 }}>
                  {orders.length === 0 ? 'Todavía no hay órdenes de parición' : 'Ninguna orden coincide con el filtro'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {orders.length === 0
                    ? 'Empezá con "Nueva orden de parición" o "Registrar partos", o desde un lote de Monitoreo Gestacional.'
                    : 'Probá con otro estado o con otra búsqueda.'}
                </Typography>
              </Box>
            ) : (
              <Stack spacing={3}>
                {visible.map((order) => (
                  <BirthOrderGroupCard key={order.id} order={order} onOpen={(opened) => setOpened(opened.id)} onIssue={setToIssue} />
                ))}
              </Stack>
            )}
          </Box>
        </>
      )}

      <BirthOrderDetailDrawer orderId={openedId} onClose={() => setOpened(null)} />
      <BirthOrderIssueDialog order={toIssue} onClose={() => setToIssue(null)} />
      <ExecuteBirthOrderDialog order={executing?.id === executingId ? (executing ?? null) : null} onClose={() => setExecutingId(null)} />
      <BirthOrderStartDialog
        open={starting === 'order' && isStarting}
        initial={initial}
        onClose={() => setIsStarting(false)}
        onExited={() => navigate('/birth-orders')}
      />
      {starting === 'register' && (
        <RegisterBirthsDialog
          key={batchId ?? 'all'}
          batchId={batchId}
          onClose={() => navigate('/birth-orders')}
          onDone={(orderId) => navigate(`/birth-orders?orderId=${orderId}`)}
        />
      )}
    </ViewLayout>
  );
};

export default BirthOrdersView;
