import React, { createContext, useContext, useMemo, useState } from 'react';

/**
 * What the LSER-01 sheet is printed from (Potreros 2.8): a planned natural service order. Batches,
 * paddock, bulls and females come from the order; only the person responsible is typed here.
 */
export interface Lser01PrintHeader {
  service_order_id: number | null;
  responsable: string;
}

const EMPTY_HEADER: Lser01PrintHeader = { service_order_id: null, responsable: '' };

interface Lser01HeaderContextValue {
  header: Lser01PrintHeader;
  setHeaderField: <K extends keyof Lser01PrintHeader>(field: K, value: Lser01PrintHeader[K]) => void;
  resetHeader: () => void;
}

const Lser01HeaderContext = createContext<Lser01HeaderContextValue | null>(null);

/** Shares the order picked for LSER-01 between the config drawer and the printable sheet. */
export const Lser01HeaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [header, setHeader] = useState<Lser01PrintHeader>(EMPTY_HEADER);

  const value = useMemo<Lser01HeaderContextValue>(
    () => ({
      header,
      setHeaderField: (field, fieldValue) => setHeader((prev) => ({ ...prev, [field]: fieldValue })),
      resetHeader: () => setHeader(EMPTY_HEADER),
    }),
    [header]
  );

  return <Lser01HeaderContext.Provider value={value}>{children}</Lser01HeaderContext.Provider>;
};

export const useLser01Header = (): Lser01HeaderContextValue => {
  const context = useContext(Lser01HeaderContext);
  if (!context) {
    throw new Error('useLser01Header must be used within Lser01HeaderProvider');
  }
  return context;
};
