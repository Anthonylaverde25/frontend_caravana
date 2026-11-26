import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import type { BirthOrderAnimalStatus, BirthOrderStatus, BirthOutcome } from '@/features/birth-orders/types';
import { DEFAULT_PAR01_CONFIG, type Par01SheetConfig } from './par01Columns';

/**
 * A blank sheet filled entirely at the round, or the sheet of a birth order. A sheet printed with
 * females on it is an order to fulfil, and it carries its code.
 */
export type Par01PrintMode = 'blank' | 'from_order';

export interface Par01PrintHeader {
  /** PA-YYYYMMDD-NNNN, blank on a sheet printed without an order or for a draft. */
  orden_paricion: string;
  orden_es_borrador: boolean;
  lote: string;
  periodo: string;
  responsable: string;
  status?: BirthOrderStatus;
  statusLabel?: string;
  headCount?: number;
  pendingCount?: number;
  resolvedCount?: number;
  overdueCount?: number;
  isClosed?: boolean;
}

/**
 * One female printed on PAR-01: her identification and current batch for the round. Due date is used
 * for sorting and showing the subtle printed `FPP venc.` hint when overdue without prior N.
 */
export interface Par01PrintFemale {
  motherId: number;
  motherIdentification: string;
  overdueReportedAt?: string | null;
  estimatedDueDate?: string | null;
  currentBatchId: number | null;
  currentBatchName: string | null;
  status: BirthOrderAnimalStatus;
  outcome?: BirthOutcome | null;
  outcomeLabel?: string | null;
  eventDate?: string | null;
  calfIdentification?: string | null;
  calfSex?: string | null;
  lossReasonLabel?: string | null;
  unplanned?: boolean;
}

const EMPTY_HEADER: Par01PrintHeader = {
  orden_paricion: '',
  orden_es_borrador: false,
  lote: '',
  periodo: '',
  responsable: '',
  isClosed: false
};

const prefsStorageKey = (companyId: number | null | undefined): string => `par01_print_prefs_${companyId ?? 'default'}`;

const loadSavedConfig = (key: string): Par01SheetConfig => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return DEFAULT_PAR01_CONFIG;
    const parsed = JSON.parse(raw) as Partial<Par01SheetConfig>;
    return {
      ...DEFAULT_PAR01_CONFIG,
      ...parsed,
      breedLegend: Array.isArray(parsed.breedLegend) ? parsed.breedLegend : []
    };
  } catch {
    return DEFAULT_PAR01_CONFIG;
  }
};

interface Par01PrintContextValue {
  mode: Par01PrintMode;
  setMode: (mode: Par01PrintMode) => void;
  blankPages: number;
  setBlankPages: (pages: number) => void;
  birthOrderId: number | null;
  setBirthOrderId: (id: number | null) => void;
  orderLockReason: string | null;
  setOrderLockReason: (reason: string | null) => void;
  females: Par01PrintFemale[];
  setFemales: (females: Par01PrintFemale[]) => void;
  header: Par01PrintHeader;
  setHeader: (header: Par01PrintHeader) => void;
  setHeaderField: <K extends keyof Par01PrintHeader>(field: K, value: Par01PrintHeader[K]) => void;
  config: Par01SheetConfig;
  updateConfig: (patch: Partial<Par01SheetConfig>) => void;
  reset: () => void;
}

const Par01PrintContext = createContext<Par01PrintContextValue | null>(null);

/**
 * Shares the PAR-01 print setup between the config drawer and the printable sheet. Sheet visual
 * preferences (tagging, weighing, breed mode, orientation) persist in localStorage per company.
 */
export const Par01PrintProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeCompanyId } = useCompany();
  const storageKey = prefsStorageKey(activeCompanyId);

  const [mode, setMode] = useState<Par01PrintMode>('blank');
  const [blankPages, setBlankPages] = useState(1);
  const [birthOrderId, setBirthOrderId] = useState<number | null>(null);
  const [orderLockReason, setOrderLockReason] = useState<string | null>(null);
  const [females, setFemales] = useState<Par01PrintFemale[]>([]);
  const [header, setHeader] = useState<Par01PrintHeader>(EMPTY_HEADER);
  const [config, setConfig] = useState<Par01SheetConfig>(() => loadSavedConfig(storageKey));

  useEffect(() => {
    setConfig(loadSavedConfig(storageKey));
  }, [storageKey]);

  const updateConfig = useCallback(
    (patch: Partial<Par01SheetConfig>) => {
      setConfig((prev) => {
        const next = { ...prev, ...patch };
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors in restricted browser contexts.
        }
        return next;
      });
    },
    [storageKey]
  );

  const reset = useCallback(() => {
    setMode('blank');
    setBlankPages(1);
    setBirthOrderId(null);
    setOrderLockReason(null);
    setFemales([]);
    setHeader(EMPTY_HEADER);
    updateConfig(DEFAULT_PAR01_CONFIG);
  }, [updateConfig]);

  const value = useMemo<Par01PrintContextValue>(
    () => ({
      mode,
      setMode,
      blankPages,
      setBlankPages: (pages) => setBlankPages(Math.min(20, Math.max(1, Math.round(pages) || 1))),
      birthOrderId,
      setBirthOrderId,
      orderLockReason,
      setOrderLockReason,
      females,
      setFemales,
      header,
      setHeader,
      setHeaderField: (field, fieldValue) => setHeader((prev) => ({ ...prev, [field]: fieldValue })),
      config,
      updateConfig,
      reset
    }),
    [mode, blankPages, birthOrderId, orderLockReason, females, header, config, updateConfig, reset]
  );

  return <Par01PrintContext.Provider value={value}>{children}</Par01PrintContext.Provider>;
};

export const usePar01Print = (): Par01PrintContextValue => {
  const context = useContext(Par01PrintContext);

  if (!context) {
    throw new Error('usePar01Print must be used within Par01PrintProvider');
  }

  return context;
};
