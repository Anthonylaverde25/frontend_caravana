import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { ServiceOrderHold } from '@/core/birth-orders/domain/entities/ServiceOrderHold';
import type { BirthOrderSummary, BirthOrderWithRoll } from '../types';

export const BIRTH_ORDERS_KEY = 'birth-orders';

/** The birth orders of the company, newest first, without their roll. Filtered on screen. */
export function useBirthOrders() {
  const { activeCompanyId } = useCompany();

  return useQuery({
    queryKey: [BIRTH_ORDERS_KEY, activeCompanyId, 'list'],
    queryFn: async (): Promise<BirthOrderSummary[]> => (await axiosInstance.get<BirthOrderSummary[]>('/birth-orders')).data,
    enabled: Boolean(activeCompanyId)
  });
}

/** The same list with each order's roll, for the view grouped by order and batch. */
export function useBirthOrdersWithRoll() {
  const { activeCompanyId } = useCompany();

  return useQuery({
    queryKey: [BIRTH_ORDERS_KEY, activeCompanyId, 'list', 'roll'],
    queryFn: async (): Promise<BirthOrderWithRoll[]> =>
      (await axiosInstance.get<BirthOrderWithRoll[]>('/birth-orders', { params: { with_roll: 1 } })).data,
    enabled: Boolean(activeCompanyId)
  });
}

/** Pregnant females whose service order is not closed yet, by caravan id. */
export function useMothersInOpenService() {
  const { activeCompanyId } = useCompany();

  return useQuery({
    queryKey: [BIRTH_ORDERS_KEY, activeCompanyId, 'mothers-in-open-service'],
    queryFn: async (): Promise<Map<number, ServiceOrderHold>> => {
      const rows = (await axiosInstance.get<{ caravan_id: number; order_id: number; code: string }[]>('/birth-orders/mothers-in-open-service')).data;

      return new Map(rows.map((row) => [row.caravan_id, { orderId: row.order_id, code: row.code }]));
    },
    enabled: Boolean(activeCompanyId)
  });
}

/** Females held by an open birth order, by caravan id: a new order does not offer them. */
export function useOpenBirthOrderMothers() {
  const { activeCompanyId } = useCompany();

  return useQuery({
    queryKey: [BIRTH_ORDERS_KEY, activeCompanyId, 'open-mothers'],
    queryFn: async (): Promise<Map<number, string>> => {
      const rows = (await axiosInstance.get<{ caravan_id: number; code: string }[]>('/birth-orders/open-mothers')).data;

      return new Map(rows.map((row) => [row.caravan_id, row.code]));
    },
    enabled: Boolean(activeCompanyId)
  });
}
