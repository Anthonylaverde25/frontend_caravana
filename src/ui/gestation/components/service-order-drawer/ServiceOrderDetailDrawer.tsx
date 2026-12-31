import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Alert, Drawer, Box, Divider } from '@mui/material';
import { ServiceOrder, useAssignServiceOrder, firstServedBatchId } from '@/features/gestation/hooks/useServiceOrders';
import { Batch } from '@/core/batches/domain/entities/Batch';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { exposedBatchNames, serviceBalance } from '@/core/service-orders/domain/rules/serviceBalance';
import { neverServed } from '@/ui/gestation/utils/serviceOrderStatus';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import OrderResponsibilityCard from '@/components/orders/OrderResponsibilityCard';

import { ServiceOrderDrawerHeader } from './ServiceOrderDrawerHeader';
import { ServiceOrderStatusCard } from './ServiceOrderStatusCard';
import { ServiceOrderZootechnicalBalance } from './ServiceOrderZootechnicalBalance';
import { ServiceOrderBatchContext } from './ServiceOrderBatchContext';
import { ServiceOrderMaleTable } from './ServiceOrderMaleTable';
import { ServiceOrderBullReplacementsHistory } from './ServiceOrderBullReplacementsHistory';
import { ServiceOrderFemaleChips } from './ServiceOrderFemaleChips';
import { ServiceOrderObservations } from './ServiceOrderObservations';
import { ServiceOrderHistoryTimeline } from './ServiceOrderHistoryTimeline';
import { ServiceOrderActionToolbar } from './ServiceOrderActionToolbar';
import ReplaceServiceBullDialog from '../dialogs/replace-bull/ReplaceServiceBullDialog';
import RetireServiceBullDialog from '../dialogs/RetireServiceBullDialog';
import ServiceOrderDiagnosisPanel from './ServiceOrderDiagnosisPanel';
import ServiceOrderInseminationsPanel from './ServiceOrderInseminationsPanel';
import ServiceOrderBreedingSteps from './ServiceOrderBreedingSteps';
import ServiceOrderPlaceSection from './ServiceOrderPlaceSection';

function resolveCaravans(ids: number[], caravanMap: Map<number, Caravan>): Caravan[] {
  return ids.reduce<Caravan[]>((acc, id) => {
    const found = caravanMap.get(id);
    if (found) acc.push(found);
    return acc;
  }, []);
}

interface ServiceOrderDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  order: ServiceOrder | null;
  caravans: Caravan[];
  batches?: Batch[];
  onPrintSheet?: (order: ServiceOrder) => void;
  onNavigateToServiceOrders?: () => void;
  /** Opened from the diagnosis tray: no link back to it. */
  inTray?: boolean;
  /** Rendered above the status card: the "Próximo paso" block of /gestation/services. */
  nextStep?: React.ReactNode;
  /** Opened to look only (e.g. from a move confirmation): no assignment, bull or order actions. */
  readOnly?: boolean;
  /** Opened over a dialog: drawn above it. */
  stacked?: boolean;
}

/**
 * ServiceOrderDetailDrawer (Container / Orchestrator)
 *
 * The service is an order over an operational batch: everything shown here comes from the order
 * (its batch, its bulls and the exposure window of each female), never from a batch of its own.
 * Opened from the batch ("En servicio" chip, service history) and from /gestation/service-orders.
 * Rounds, bull withdrawal and closing are worked in the diagnosis tray, linked from the toolbar.
 */
export const ServiceOrderDetailDrawer: React.FC<ServiceOrderDetailDrawerProps> = ({
  open,
  onClose,
  order,
  caravans,
  batches,
  onPrintSheet,
  onNavigateToServiceOrders,
  inTray = false,
  nextStep,
  readOnly = false,
  stacked = false,
}) => {
  // Keep the last order while the drawer animates out.
  const lastOrderRef = useRef<ServiceOrder | null>(order);
  const [selectedBullToReplace, setSelectedBullToReplace] = useState<Caravan | null>(null);
  const [selectedBullToRetire, setSelectedBullToRetire] = useState<Caravan | null>(null);
  const can = useCan();
  const assignOrder = useAssignServiceOrder();

  const { data: fetchedBatches = [] } = useBatches(undefined, undefined, 'own');
  const availableBatches = batches && batches.length > 0 ? batches : fetchedBatches;

  useEffect(() => {
    if (order) lastOrderRef.current = order;
  }, [order]);

  const currentOrder = order ?? lastOrderRef.current;
  const canAssign = Boolean(
    !readOnly &&
      currentOrder &&
      ['PLANNED', 'DRAFT', 'APPROVED', 'BULLS_WITHDRAWN', 'SERVICE_ENDED'].includes(currentOrder.status) &&
      (can(Permission.BREEDING_SERVICES_WRITE) || can(Permission.BREEDING_DIAGNOSIS_WRITE) || can(Permission.HERD_ORDERS_EXECUTE))
  );
  const currentBatch = useMemo(
    () => availableBatches.find((b) => b.id === firstServedBatchId(currentOrder)) ?? null,
    [availableBatches, currentOrder]
  );

  const caravanMap = useMemo(() => new Map(caravans.map((c) => [c.id, c])), [caravans]);

  const maleCaravans = useMemo(
    () => resolveCaravans(currentOrder?.all_male_caravan_ids || currentOrder?.male_caravan_ids || [], caravanMap),
    [currentOrder, caravanMap]
  );

  const femaleCaravans = useMemo(
    () => resolveCaravans(currentOrder?.female_caravan_ids || [], caravanMap),
    [currentOrder, caravanMap]
  );

  const balance = useMemo(() => serviceBalance(currentOrder), [currentOrder]);
  const ratio = balance.females === 0 ? 0 : Number(((balance.bulls / balance.females) * 100).toFixed(1));

  // Voiding takes its batches off the order: they are told by where its females were.
  const formerBatchNames = useMemo(() => exposedBatchNames(currentOrder, availableBatches), [currentOrder, availableBatches]);

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        sx={stacked ? { zIndex: (theme) => theme.zIndex.modal + 1 } : undefined}
        PaperProps={{ sx: { width: { xs: '100%', sm: 460, md: 520 }, display: 'flex', flexDirection: 'column' } }}
      >
        <ServiceOrderDrawerHeader order={currentOrder} batch={currentBatch} onClose={onClose} />

        <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
          {nextStep}
          {currentOrder?.bulls_left_alone && (
            <Alert severity="warning" sx={{ fontSize: 'support', py: 0.5, mb: 2 }}>
              {`Servicio terminado el ${currentOrder.bulls_left_alone.ended_on.split('-').reverse().join('/')} · toros todavía en ${currentOrder.bulls_left_alone.paddock_name ?? 'un lugar sin registrar'}. `}
              Sigue al tacto con lo que estuvo expuesto; los toros quedan ahí hasta que registres el retiro o una orden nueva los tome.
            </Alert>
          )}
          <ServiceOrderStatusCard order={currentOrder} batch={currentBatch} />
          {currentOrder && (
            <Box sx={{ mb: 2.5 }}>
              <OrderResponsibilityCard
                assignee={currentOrder.assignee ?? null}
                completedBy={currentOrder.completed_by ?? null}
                lastNotified={currentOrder.last_notified ?? null}
                canAssign={canAssign}
                isAssigning={assignOrder.isPending}
                onAssign={(employeeId) => assignOrder.mutate({ id: currentOrder.id, employee_id: employeeId })}
              />
            </Box>
          )}
          <ServiceOrderDiagnosisPanel order={currentOrder} showIncidents={false} />
          {!readOnly && currentOrder && <ServiceOrderBreedingSteps orderId={currentOrder.id} />}
          <ServiceOrderZootechnicalBalance femaleCount={balance.females} maleCount={balance.bulls} ratio={ratio} />
          <Divider sx={{ my: 2.5 }} />
          <ServiceOrderBatchContext order={currentOrder} batch={currentBatch} formerBatchNames={formerBatchNames} />
          <ServiceOrderPlaceSection order={currentOrder} />
          <Divider sx={{ my: 2.5 }} />

          {/* AI without repaso (semen S-B): no bull ever served the batch. */}
          {(currentOrder?.service_method !== 'AI' || currentOrder?.insemination_summary?.had_repaso_bulls) && (
            <>
              <ServiceOrderMaleTable
                maleCaravans={maleCaravans}
                maleDetails={currentOrder?.male_details}
                neverServed={neverServed(currentOrder)}
                onOpenReplaceDialog={readOnly ? undefined : (bull) => setSelectedBullToReplace(bull)}
                onOpenRetireDialog={readOnly ? undefined : (bull) => setSelectedBullToRetire(bull)}
              />
              <ServiceOrderBullReplacementsHistory serviceOrderId={currentOrder?.id} />
            </>
          )}

          <Divider sx={{ my: 2.5 }} />
          <ServiceOrderFemaleChips femaleCaravans={femaleCaravans} exposures={currentOrder?.female_exposures ?? []} />
          <ServiceOrderInseminationsPanel order={currentOrder} />
          <ServiceOrderObservations observations={currentOrder?.observations} />
          <ServiceOrderHistoryTimeline history={currentOrder?.history} batches={currentOrder?.batches} />
        </Box>

        {!readOnly && (
          <ServiceOrderActionToolbar
            order={currentOrder}
            onClose={onClose}
            onPrintSheet={onPrintSheet}
            onNavigateToServiceOrders={onNavigateToServiceOrders}
            inTray={inTray}
          />
        )}
      </Drawer>

      {selectedBullToReplace && currentOrder && (
        <ReplaceServiceBullDialog
          open={Boolean(selectedBullToReplace)}
          onClose={() => setSelectedBullToReplace(null)}
          bull={selectedBullToReplace}
          order={currentOrder}
          batches={availableBatches}
          caravans={caravans}
        />
      )}

      <RetireServiceBullDialog
        open={selectedBullToRetire !== null}
        onClose={() => setSelectedBullToRetire(null)}
        bull={selectedBullToRetire}
        order={currentOrder}
        batches={availableBatches}
      />
    </>
  );
};

export default ServiceOrderDetailDrawer;
