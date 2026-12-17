import { useMemo } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import { useCan } from '@/features/access/useCan';
import { Permission } from '@/core/access/permissions';
import { weightedPregnancyRate, type WeightedPregnancyRate } from '../../utils/weightedPregnancyRate';
import { computeCalvingCalendar, computeGestationStats, nextCalvingMonths } from './gestationDashboardMetrics';

// Same permissions the destination routes ask for.
const SERVICES_ACCESS = [Permission.BREEDING_SERVICES_VIEW, Permission.BREEDING_DIAGNOSIS_VIEW];
const TRANSFERS_ACCESS = [Permission.HERD_TRANSFERS_VIEW, Permission.HERD_ORDERS_VIEW];

/** What the rate is made of, or why there is none. */
function pregnancyCaptionOf(
  pregnancy: WeightedPregnancyRate,
  state: { canSee: boolean; isError: boolean; isLoading: boolean }
): string {
  if (!state.canSee) return 'Sin permiso para ver los servicios';

  if (state.isError) return 'No se pudieron cargar los servicios';

  if (state.isLoading) return 'Cargando servicios…';

  if (pregnancy.rate === null) return 'Sin servicios cerrados con tacto';

  return `${pregnancy.pregnant} de ${pregnancy.diagnosed} diagnosticadas en servicios cerrados`;
}

/** Data of the reproductive board: pregnant females, their figures and the rate of the closed services. */
export function useGestationDashboard() {
  const { activeCompanyId } = useCompany();
  const { data: caravans, isLoading } = useCaravans(activeCompanyId);

  const can = useCan();
  const canSeeServices = can(SERVICES_ACCESS);
  const canSeeTransfers = can(TRANSFERS_ACCESS);

  // The pregnancy rate comes from the closed service orders, as in the services history.
  const orders = useServiceOrders({ enabled: canSeeServices });
  const pregnancy = useMemo(() => weightedPregnancyRate(orders.data ?? []), [orders.data]);
  const pregnancyCaption = pregnancyCaptionOf(pregnancy, {
    canSee: canSeeServices,
    isError: orders.isError,
    isLoading: orders.isLoading
  });

  const gestatingCaravans = useMemo(() => (caravans ?? []).filter((c) => c.active_gestation !== null), [caravans]);
  const stats = useMemo(() => computeGestationStats(gestatingCaravans), [gestatingCaravans]);
  const calvingMonths = useMemo(() => nextCalvingMonths(), []);
  const calvingCalendar = useMemo(
    () => computeCalvingCalendar(gestatingCaravans, calvingMonths),
    [gestatingCaravans, calvingMonths]
  );

  return {
    isLoading,
    gestatingCaravans,
    stats,
    pregnancy,
    pregnancyCaption,
    calvingMonths,
    calvingCalendar,
    canSeeServices,
    canSeeTransfers
  };
}
