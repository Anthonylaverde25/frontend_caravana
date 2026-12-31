import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';

export type SireIdentificationMethod = 'operational' | 'phenotype' | 'lab_genetic';

export interface PaternityCandidate {
  type?: 'caravan' | 'semen_sire';
  id: number | null;
  semen_sire_id?: number | null;
  identification: string;
  joined_at: string | null;
  retired_at: string | null;
  /** The other order he was serving in when he was with the mother; null: the calf's own service. */
  order_code: string | null;
  /** He was of no service: loose in the paddock with the mother. */
  loose?: boolean;
  inseminated_on?: string | null;
  /** Whether his stay or insemination crossed the estimated conception; null when unknown. */
  compatible_by_date: boolean | null;
}

export interface PendingPaternity {
  calf_id: number;
  calf_identification: string | null;
  calf_sex: string | null;
  birth_date: string;
  mother_id: number;
  mother_identification: string | null;
  batch_id: number | null;
  batch_name: string | null;
  gestation_id: number | null;
  service_order_id: number | null;
  service_order_code: string | null;
  conception_window: { from: string; to: string };
  candidates: PaternityCandidate[];
  days_pending: number;
}

/**
 * A male that can be chosen as sire besides the service candidates, with the span in which he
 * could sire: from service age (null when his birth is unknown) to his castration (null while intact).
 */
export interface PaternitySireOption {
  id: number;
  identification: string;
  category_name: string | null;
  castrated_on: string | null;
  fertile_from: string | null;
  fertile_until: string | null;
}

export const paternityKeys = {
  pending: ['paternity', 'pending'] as const,
  sireOptions: ['paternity', 'sire-options'] as const,
};

/** Calves born without a confirmed sire, with their candidate sires ("Paternidad pendiente"). */
export function usePendingPaternities() {
  return useQuery<PendingPaternity[]>({
    queryKey: paternityKeys.pending,
    queryFn: async () => (await axiosInstance.get('/paternity/pending')).data,
  });
}

/** The males of the company that could ever sire, for the sire selects (paternity and calvings). */
export function usePaternitySireOptions() {
  return useQuery<PaternitySireOption[]>({
    queryKey: paternityKeys.sireOptions,
    queryFn: async () => (await axiosInstance.get('/paternity/sire-options')).data,
    staleTime: 1000 * 60 * 2,
  });
}
