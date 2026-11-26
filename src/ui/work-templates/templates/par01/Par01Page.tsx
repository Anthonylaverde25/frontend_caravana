import React from 'react';
import { Paper } from '@mui/material';
import Par01Closing from './Par01Closing';
import { par01ColumnsOf, type Par01BatchGroup, type Par01PaginatedPage, type Par01SheetConfig } from './par01Columns';
import Par01Grid from './Par01Grid';
import Par01PageHeader from './Par01PageHeader';
import type { Par01PrintHeader, Par01PrintMode } from './Par01PrintContext';

export interface Par01PageProps {
  code: string;
  title: string;
  establishment: string;
  renspa: string | null;
  mode: Par01PrintMode;
  header: Par01PrintHeader;
  config: Par01SheetConfig;
  page: Par01PaginatedPage;
  batches: Par01BatchGroup[];
  batchPagesMap: Record<string, string[]>;
  showBatchSubheaders: boolean;
  priorBatchKeys: Set<string>;
  priorFreeHeader: boolean;
  expectedCount: number;
  landscape: boolean;
  todayIso: string;
}

/**
 * One A4 page of the canonical monochrome PAR-01 sheet: compact header + integrated `[LOTE A
 * RECORRER]`, dynamic zero-phantom-column grid, closing checksum + observations + signatures.
 */
export const Par01Page: React.FC<Par01PageProps> = ({
  code,
  title,
  establishment,
  renspa,
  mode,
  header,
  config,
  page,
  batches,
  batchPagesMap,
  showBatchSubheaders,
  priorBatchKeys,
  priorFreeHeader,
  expectedCount,
  landscape,
  todayIso
}) => {
  const isBlank = mode === 'blank';
  const isClosed = Boolean(header.isClosed);
  const columns = par01ColumnsOf(config, isBlank, landscape);
  const width = landscape ? '297mm' : '210mm';
  const height = landscape ? '210mm' : '297mm';
  const padding = landscape ? '8mm' : '9mm';

  return (
    <Paper
      className="print-page"
      elevation={0}
      sx={{
        p: padding,
        width,
        maxWidth: '100%',
        mx: 'auto',
        minHeight: height,
        bgcolor: '#ffffff',
        color: '#000000',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        borderRadius: '4px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.05)',
        border: '1px solid #d8dde6',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        '@media print': {
          boxShadow: 'none',
          border: 'none',
          borderRadius: 0,
          m: 0,
          p: padding,
          minHeight: height,
          height
        }
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: landscape ? 5 : 8
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontWeight: 900,
                letterSpacing: -0.5,
                textTransform: 'uppercase',
                lineHeight: 1.1,
                fontSize: landscape ? 16 : 18,
                color: '#000'
              }}
            >
              {title}
            </h2>
            <div style={{ color: '#333', fontWeight: 600, fontSize: 9.8, marginTop: 2 }}>
              Recorrida de parición • Crías nacen en el lote actual de su madre • Padre y dientes se resuelven en sistema
            </div>
          </div>
          <div style={{ fontWeight: 800, fontSize: 9, textAlign: 'right', letterSpacing: 0.3, color: '#000' }}>
            DOCUMENTO DE REGISTRO OFICIAL
          </div>
        </div>

        <Par01PageHeader
          code={code}
          establishment={establishment}
          renspa={renspa}
          mode={mode}
          header={header}
          config={config}
          batches={batches}
          batchKeysOnPage={page.batchKeysOnPage}
          batchPagesMap={batchPagesMap}
          pageNumber={isBlank ? null : page.pageNum}
          pageTotal={isBlank ? null : page.pageTotal}
          landscape={landscape}
        />

        <Par01Grid
          columns={columns}
          items={page.items}
          batches={batches}
          showBatchSubheaders={showBatchSubheaders}
          priorBatchKeys={priorBatchKeys}
          priorFreeHeader={priorFreeHeader}
          isBlank={isBlank}
          isClosed={isClosed}
          landscape={landscape}
          todayIso={todayIso}
        />
      </div>

      <Par01Closing
        code={code}
        orderCode={header.orden_es_borrador ? 'BORRADOR' : header.orden_paricion}
        isBlank={isBlank}
        isClosed={isClosed}
        isLast={page.isLast}
        expectedCount={expectedCount}
        pageNumber={isBlank ? null : page.pageNum}
        pageTotal={isBlank ? null : page.pageTotal}
        landscape={landscape}
      />
    </Paper>
  );
};

export default Par01Page;
