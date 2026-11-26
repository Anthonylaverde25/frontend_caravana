import React from 'react';
import { formatBreedLabel, type Par01BatchGroup, type Par01SheetConfig } from './par01Columns';
import type { Par01PrintHeader, Par01PrintMode } from './Par01PrintContext';
import {
  actTag,
  bandHead,
  bandTable,
  breedStrip,
  cell,
  closedBanner,
  codeCell,
  draftBanner,
  fieldHead,
  lotChipStyle,
  lotPageTag,
  lotVisitBadge,
  lotVisitRowCell,
  MONO,
  orderStatusPill,
  refCode,
  renspaBadge,
  roundDateCell
} from './par01Styles';

interface Par01PageHeaderProps {
  code: string;
  establishment: string;
  renspa: string | null;
  mode: Par01PrintMode;
  header: Par01PrintHeader;
  config: Par01SheetConfig;
  batches: Par01BatchGroup[];
  batchKeysOnPage: Set<string>;
  batchPagesMap: Record<string, string[]>;
  pageNumber: number | null;
  pageTotal: number | null;
  landscape: boolean;
}

const statusPillText = (header: Par01PrintHeader): string => {
  if (header.orden_es_borrador) return `BORRADOR · ${header.headCount ?? 0} PEND.`;
  if (header.isClosed) return `${(header.statusLabel ?? 'CERRADA').toUpperCase()} · ${header.resolvedCount ?? 0}/${header.headCount ?? 0}`;
  if (header.status === 'PARTIAL') return `PARCIAL · ${header.resolvedCount ?? 0}/${header.headCount ?? 0} RESUELTAS`;
  return `${(header.statusLabel ?? 'EMITIDA').toUpperCase()} · ${header.pendingCount ?? 0} PENDIENTES`;
};

/**
 * Monochrome header repeated on every PAR-01 page so a loose sheet stays self-contained: Band 1
 * identifies order/template/establishment/page, Band 2 carries period/responsible/round date and
 * (only on emitted orders) the integrated `[LOTE A RECORRER]` strip, plus the optional breed legend
 * strip read by Gemini Vision at scan time.
 */
export const Par01PageHeader: React.FC<Par01PageHeaderProps> = ({
  code,
  establishment,
  renspa,
  mode,
  header,
  config,
  batches,
  batchKeysOnPage,
  batchPagesMap,
  pageNumber,
  pageTotal,
  landscape
}) => {
  const fromOrder = mode === 'from_order';
  const mb = landscape ? 5 : 6;
  const pageLabel = fromOrder && pageNumber && pageTotal ? `HOJA ${pageNumber} DE ${pageTotal}` : 'HOJA ___ DE ___';
  const orderDisplay = fromOrder
    ? header.orden_es_borrador
      ? 'BORRADOR'
      : header.orden_paricion || ' '
    : '________________';

  return (
    <>
      {header.orden_es_borrador && (
        <div style={draftBanner}>BORRADOR — VISTA PREVIA NO VÁLIDA PARA CAMPO (EMITIR ANTES DE IMPRIMIR)</div>
      )}
      {header.isClosed && (
        <div style={closedBanner}>ORDEN {header.statusLabel?.toUpperCase() ?? 'CERRADA'} — PLANILLA SÓLO DE CONSULTA</div>
      )}

      <table style={{ ...bandTable, marginBottom: mb }}>
        <tbody>
          <tr>
            <td style={{ ...bandHead, width: '28%' }}>Orden de parición</td>
            <td style={{ ...bandHead, width: '14%' }}>Template code</td>
            <td style={{ ...fieldHead, width: '40%' }}>Establecimiento · RENSPA</td>
            <td style={{ ...bandHead, width: '18%' }}>Hoja N de M</td>
          </tr>
          <tr style={{ height: 28 }}>
            <td style={{ ...codeCell, fontSize: 12 }}>{orderDisplay}</td>
            <td style={{ ...codeCell, fontSize: 12 }}>{code}</td>
            <td style={cell}>
              <div style={{ fontWeight: 800, fontSize: 9.8 }}>{establishment}</div>
              {renspa && <span style={renspaBadge}>RENSPA {renspa}</span>}
            </td>
            <td style={{ ...codeCell, fontSize: 11 }}>{pageLabel}</td>
          </tr>
        </tbody>
      </table>

      <table style={{ ...bandTable, marginBottom: mb }}>
        <tbody>
          <tr>
            <td style={{ ...fieldHead, width: '32%' }}>Período de parición</td>
            <td style={{ ...fieldHead, width: '34%' }}>Responsable / Recorredor</td>
            <td style={{ ...bandHead, width: '34%' }}>Fecha de recorrida (informativa)</td>
          </tr>
          <tr style={{ height: 26 }}>
            <td style={{ ...cell, fontWeight: 700, fontSize: 9.5 }}>{header.periodo || '—'}</td>
            <td style={{ ...cell, fontWeight: 700, fontSize: 9.5 }}>{header.responsable || ''}</td>
            <td style={{ ...roundDateCell, fontSize: 10.5 }}>____ / ____ / ________</td>
          </tr>
          {fromOrder && (
            <tr>
              <td colSpan={3} style={lotVisitRowCell}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7, flex: '1 1 auto', minWidth: 0, fontSize: 9.5 }}>
                    <span style={lotVisitBadge}>{batches.length > 1 ? 'LOTES A RECORRER' : 'LOTE A RECORRER'}</span>
                    {batches.length === 0 ? (
                      <span style={{ fontWeight: 700, color: '#475569' }}>Sin lote asignado</span>
                    ) : batches.length === 1 ? (
                      <div>
                        <span style={{ fontWeight: 900, color: '#000', fontSize: 10.2 }}>{batches[0].name}</span>{' '}
                        <span style={{ fontWeight: 700, color: '#374151', fontSize: 8.6 }}>
                          ({batches[0].pending} {header.isClosed ? 'en orden' : 'pendientes'}
                          {batches[0].overdue > 0 ? ` · ${batches[0].overdue} atrasadas` : ''})
                        </span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px', lineHeight: 1.35 }}>
                        {batches.map((b) => {
                          const onThisPage = batchKeysOnPage.has(b.key);
                          const pageTags = (batchPagesMap[b.key] ?? []).join('–');

                          return (
                            <span key={b.key} style={lotChipStyle(onThisPage)}>
                              <span style={refCode}>{b.code}</span>
                              <strong>{b.name}</strong>
                              <span style={{ fontWeight: 700, color: '#374151', fontSize: 8.4 }}>
                                ({b.pending}
                                {b.overdue > 0 ? `, ${b.overdue}v` : ''})
                              </span>
                              {(pageTotal ?? 1) > 1 && pageTags && <span style={lotPageTag}>{pageTags}</span>}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <span style={orderStatusPill}>{statusPillText(header)}</span>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {config.breedMode === 'CODE' && config.breedLegend.length > 0 && (
        <div style={breedStrip}>
          <span style={actTag(true)}>RAZA · ANOTAR CÓDIGO</span>
          {config.breedLegend.map((entry) => (
            <span key={entry.code}>
              <span style={{ ...refCode, marginRight: 3 }}>{entry.code}</span>
              <strong>{formatBreedLabel(entry)}</strong>
            </span>
          ))}
          <span style={{ color: '#475569', marginLeft: 'auto', fontFamily: MONO, fontSize: 7.4 }}>
            Opcional · Padre y dientes se resuelven en sistema
          </span>
        </div>
      )}

      {config.breedMode === 'FIXED' && config.fixedBreed && (
        <div style={breedStrip}>
          <span style={actTag(false)}>RAZA FIJA · NO ANOTAR</span>
          <strong>{formatBreedLabel(config.fixedBreed)}</strong>
          <span style={{ color: '#475569' }}>(aplica a todas las crías de esta hoja · sin columna Raza/Pelaje)</span>
        </div>
      )}
    </>
  );
};

export default Par01PageHeader;
