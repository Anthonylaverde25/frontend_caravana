import React, { useEffect, useMemo } from 'react';
import { Box } from '@mui/material';
import { useWorkTemplatePrint } from '@/contexts/WorkTemplatePrintContext';
import { useMarkBirthOrderPrinted } from '@/features/birth-orders/hooks/useBirthOrderMutations';
import { usePar01OrderPrint } from '../../hooks/usePar01OrderPrint';
import { buildPar01Batches, paginatePar01Order, par01FitsPortrait } from './par01Columns';
import Par01Page from './Par01Page';
import { usePar01Print } from './Par01PrintContext';

/**
 * PAR-01 printable sheet orchestrator: syncs paper orientation with WorkTemplatePrintContext,
 * paginates open/closed orders and blank sheets, and records `printed_at` on actual print/PDF.
 */
export const TemplatePAR01: React.FC = () => {
  const { template, farm, activeCompany, printAreaRef, activeFarm, setOnPrinted, setPrintLock, setPageOrientation } =
    useWorkTemplatePrint();
  const { mode, blankPages, females, header, birthOrderId, orderLockReason, config } = usePar01Print();
  const { mutate: markPrinted } = useMarkBirthOrderPrinted();

  // Lives here and not in the config drawer: MUI does not mount a closed drawer.
  usePar01OrderPrint();

  const isBlank = mode === 'blank' || females.length === 0;
  const fitsPortrait = par01FitsPortrait(config, isBlank);
  const landscape = !fitsPortrait || config.orientation === 'landscape';

  useEffect(() => {
    setPageOrientation(landscape ? 'landscape' : 'portrait');
    return () => setPageOrientation('portrait');
  }, [landscape, setPageOrientation]);

  useEffect(() => {
    setOnPrinted(mode === 'from_order' && birthOrderId ? () => markPrinted(birthOrderId) : null);
    return () => setOnPrinted(null);
  }, [mode, birthOrderId, setOnPrinted, markPrinted]);

  useEffect(() => {
    setPrintLock(mode === 'from_order' ? orderLockReason : null);
    return () => setPrintLock(null);
  }, [mode, orderLockReason, setPrintLock]);

  const displayFarm = activeFarm || farm;
  const code = template?.code || 'PAR-01';
  const title = template?.title || 'Planilla de Parición';
  const establishment = `${activeCompany?.name || 'ESTABLECIMIENTO GANADERO'}${displayFarm ? ` • ${displayFarm.name}` : ''}`;
  const renspa = displayFarm?.renspa ?? null;
  const printedHeader = isBlank ? { ...header, orden_paricion: '', orden_es_borrador: false, isClosed: false } : header;
  const todayIso = new Date().toLocaleDateString('en-CA');

  const batches = useMemo(() => (isBlank ? [] : buildPar01Batches(females)), [isBlank, females]);
  const { pages, batchPagesMap, multiLot } = useMemo(
    () =>
      paginatePar01Order(females, batches, {
        isBlank,
        blankPages,
        isLandscape: landscape,
        includeFreeRows: !printedHeader.isClosed
      }),
    [females, batches, isBlank, blankPages, landscape, printedHeader.isClosed]
  );

  // Track batches already introduced on previous pages so cross-page continuations say `(continuación)`.
  const runningBatches = new Set<string>();
  let runningFreeHeader = false;

  return (
    <Box
      ref={printAreaRef}
      sx={{
        width: landscape ? '297mm' : '210mm',
        maxWidth: '100%',
        mx: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3
      }}
    >
      {pages.map((page) => {
        const priorBatchKeys = new Set(runningBatches);
        const priorFreeHeader = runningFreeHeader;

        page.items.forEach((item) => {
          if (item.isFree) runningFreeHeader = true;
          else if (item.batchKey) runningBatches.add(item.batchKey);
        });

        return (
          <Par01Page
            key={page.pageNum}
            code={code}
            title={title}
            establishment={establishment}
            renspa={renspa}
            mode={isBlank ? 'blank' : 'from_order'}
            header={printedHeader}
            config={config}
            page={page}
            batches={batches}
            batchPagesMap={batchPagesMap}
            showBatchSubheaders={multiLot}
            priorBatchKeys={priorBatchKeys}
            priorFreeHeader={priorFreeHeader}
            expectedCount={females.length}
            landscape={landscape}
            todayIso={todayIso}
          />
        );
      })}
    </Box>
  );
};

export default TemplatePAR01;
