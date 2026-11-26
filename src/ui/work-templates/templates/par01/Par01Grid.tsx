import React from 'react';
import {
  FREE_ROW_BG,
  instructionsStrip,
  lotSubheaderTd,
  lotSubNum,
  markBox,
  MONO,
  naCell,
  overdueTag,
  tableSx
} from './par01Styles';
import type { Par01BatchGroup, Par01Column, Par01RowItem } from './par01Columns';
import type { Par01PrintFemale } from './Par01PrintContext';

interface Par01GridProps {
  columns: Par01Column[];
  items: Par01RowItem[];
  batches: Par01BatchGroup[];
  showBatchSubheaders: boolean;
  /** Batches whose primary header was already printed on an earlier page (for `(continuación)`). */
  priorBatchKeys: Set<string>;
  priorFreeHeader: boolean;
  isBlank: boolean;
  isClosed: boolean;
  landscape: boolean;
  todayIso: string;
}

const thBase: React.CSSProperties = {
  border: '1px solid #000',
  padding: '2px 4px',
  background: '#e5e7eb',
  fontWeight: 900,
  textTransform: 'uppercase',
  fontSize: 7.7,
  lineHeight: 1.15,
  verticalAlign: 'middle'
};

const thSub: React.CSSProperties = {
  display: 'block',
  fontSize: 6.6,
  fontWeight: 700,
  textTransform: 'none',
  color: '#374151',
  marginTop: 1
};

const shortDayMonth = (iso: string): string => iso.slice(0, 10).split('-').reverse().slice(0, 2).join('/');
const formatDateShort = (iso: string): string => iso.slice(0, 10).split('-').reverse().join('/');

const DigitTicks: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 3,
      right: 3,
      bottom: 0,
      height: 5,
      display: 'grid',
      gridTemplateColumns: 'repeat(10, 1fr)',
      pointerEvents: 'none'
    }}
  >
    {Array.from({ length: 10 }, (_, i) => (
      <span key={i} style={{ borderRight: i < 9 ? '1px solid #cbd5e1' : 'none', height: '100%' }} />
    ))}
  </div>
);

const outcomeChecked = (female: Par01PrintFemale | null, key: Par01Column['key'], isClosed: boolean): boolean => {
  if (!isClosed || !female) return false;
  if (key === 'res_v') return female.outcome === 'LIVE';
  if (key === 'res_nm') return female.outcome === 'STILLBORN';
  if (key === 'res_m') return female.outcome === 'PERINATAL_DEATH';
  if (key === 'res_n') return female.status === 'OVERDUE' || Boolean(female.overdueReportedAt);
  return false;
};

/**
 * Printable PAR-01 data table: 16 rows portrait (12 landscape) with dedicated mark boxes (`13x13`),
 * 10-digit guides for handwritten tags, clean `Atrasada (N)` hint lines (`N dd/mm` or `FPP venc.`),
 * disabled `—` on pre-printed rows for `Fuera de orden`, and optional multi-lot black dividers.
 */
export const Par01Grid: React.FC<Par01GridProps> = ({
  columns,
  items,
  batches,
  showBatchSubheaders,
  priorBatchKeys,
  priorFreeHeader,
  isBlank,
  isClosed,
  landscape,
  todayIso
}) => {
  const outcomeCols = columns.filter((c) => c.group === 'outcome');
  const firstOutcomeIdx = columns.findIndex((c) => c.group === 'outcome');
  const sexCols = columns.filter((c) => c.group === 'sex');
  const firstSexIdx = columns.findIndex((c) => c.group === 'sex');
  const subCols = [...outcomeCols, ...sexCols];

  const rowHeight = landscape ? 23.5 : showBatchSubheaders ? 26 : 30;
  const tdBase: React.CSSProperties = {
    border: '1px solid #000',
    padding: '2px 4px',
    fontSize: 9.6,
    height: rowHeight,
    verticalAlign: 'middle',
    overflow: 'hidden',
    boxSizing: 'border-box'
  };

  const batchByKey = new Map(batches.map((b) => [b.key, b]));
  const seenBatches = new Set(priorBatchKeys);
  let seenFreeHeader = priorFreeHeader;
  let lastGroupOnThisPage: string | null = null;

  const instructionText = isBlank
    ? '1 vientre/fila • Escribir CARAVANA MADRE (10 díg.) • Marcar X en 1 resultado (V/NM/M) • Sexo obligatorio si parió • FECHA por fila (DD/MM/AA) • Aborto → Monitoreo Gestacional.'
    : '1 vientre/fila • Marcar X en 1 resultado (V/NM/M) o Atrasada (N) si pasó su fecha y sigue sin parir • Sexo obligatorio si parió • FECHA por fila (DD/MM/AA) • Vacío = pendiente • Grises = fuera de orden (marcar X).';

  const renderCell = (col: Par01Column, item: Par01RowItem) => {
    const female = item.female;
    const bg = item.isFree ? FREE_ROW_BG : undefined;

    if (col.key === 'n') {
      return (
        <td key={col.key} style={{ ...tdBase, background: bg, textAlign: 'center', fontWeight: 800, color: '#374151' }}>
          {item.num}
        </td>
      );
    }

    if (col.key === 'madre') {
      if (!item.isFree && female?.motherIdentification) {
        return (
          <td key={col.key} style={{ ...tdBase, background: bg }}>
            <span style={{ fontFamily: MONO, fontWeight: 900, fontSize: 9.5, letterSpacing: 0.2 }}>
              {female.motherIdentification}
            </span>
          </td>
        );
      }

      return (
        <td key={col.key} style={{ ...tdBase, background: bg, position: 'relative' }}>
          <DigitTicks />
        </td>
      );
    }

    if (col.key === 'res_v' || col.key === 'res_nm' || col.key === 'res_m' || col.key === 'res_n') {
      const checked = outcomeChecked(female, col.key, isClosed);
      const isFppOverdue =
        col.key === 'res_n' &&
        !isClosed &&
        female?.status === 'PENDING' &&
        Boolean(female.estimatedDueDate) &&
        (female?.estimatedDueDate?.slice(0, 10) ?? '9999') < todayIso;
      const hint =
        col.key === 'res_n' && female?.overdueReportedAt
          ? `N ${shortDayMonth(female.overdueReportedAt)}`
          : isFppOverdue
            ? 'FPP venc.'
            : null;

      return (
        <td key={col.key} style={{ ...tdBase, background: bg, textAlign: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
            <div style={markBox}>{checked ? '✕' : null}</div>
            {hint && <span style={overdueTag}>{hint}</span>}
          </div>
        </td>
      );
    }

    if (col.key === 'cria') {
      return (
        <td key={col.key} style={{ ...tdBase, background: bg, position: 'relative' }}>
          {isClosed && female?.calfIdentification ? (
            <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 9.2 }}>{female.calfIdentification}</span>
          ) : (
            <DigitTicks />
          )}
        </td>
      );
    }

    if (col.key === 'sexo_m' || col.key === 'sexo_h') {
      const checked = isClosed && female?.calfSex === (col.key === 'sexo_m' ? 'M' : 'H');
      return (
        <td key={col.key} style={{ ...tdBase, background: bg, textAlign: 'center' }}>
          <div style={markBox}>{checked ? '✕' : null}</div>
        </td>
      );
    }

    if (col.key === 'fecha') {
      return (
        <td key={col.key} style={{ ...tdBase, background: bg, textAlign: 'center', fontFamily: MONO, fontSize: 8.5, fontWeight: 700 }}>
          {isClosed && female?.eventDate ? formatDateShort(female.eventDate) : ''}
        </td>
      );
    }

    if (col.key === 'fuera') {
      if (!item.isFree && female) {
        const unplannedClosed = isClosed && female.unplanned;
        return (
          <td key={col.key} style={{ ...tdBase, ...(unplannedClosed ? {} : naCell) }}>
            {unplannedClosed ? 'X' : '—'}
          </td>
        );
      }
      return (
        <td key={col.key} style={{ ...tdBase, background: bg, textAlign: 'center' }}>
          <div style={markBox} />
        </td>
      );
    }

    // `peso`, `raza`, `pelaje` remain blank for handwriting (closed orders show loss note in `raza` if present).
    return (
      <td key={col.key} style={{ ...tdBase, background: bg, fontSize: 7.8, color: '#475569' }}>
        {col.key === 'raza' && isClosed && female?.lossReasonLabel && female.outcome === 'ABORTION'
          ? female.lossReasonLabel
          : ''}
      </td>
    );
  };

  return (
    <>
      <div style={instructionsStrip}>{instructionText}</div>
      <table style={{ ...tableSx, border: '1.5px solid #000' }}>
        <colgroup>
          {columns.map((col) => (
            <col key={col.key} style={{ width: `${col.width.toFixed(2)}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((col, idx) => {
              if (col.group === 'outcome') {
                return idx === firstOutcomeIdx ? (
                  <th key="outcome" colSpan={outcomeCols.length} style={{ ...thBase, textAlign: 'center', padding: '2px 3px' }}>
                    Resultado (X)
                  </th>
                ) : null;
              }
              if (col.group === 'sex') {
                return idx === firstSexIdx ? (
                  <th key="sex" colSpan={sexCols.length} style={{ ...thBase, textAlign: 'center', padding: '2px 3px' }}>
                    Sexo (X)
                  </th>
                ) : null;
              }
              return (
                <th key={col.key} rowSpan={2} style={{ ...thBase, textAlign: col.center ? 'center' : 'left' }}>
                  {col.label}
                  {col.sub && <span style={thSub}>{col.sub}</span>}
                </th>
              );
            })}
          </tr>
          <tr>
            {subCols.map((col) => (
              <th key={col.key} style={{ ...thBase, textAlign: 'center', fontSize: 6.6, padding: '1px 2px', letterSpacing: '-0.02em' }}>
                {col.label}
                {col.sub && <span style={thSub}>{col.sub}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const elements: React.ReactNode[] = [];
            const grp = item.isFree ? 'FREE' : (item.batchKey ?? 'none');

            if (showBatchSubheaders && grp !== lastGroupOnThisPage) {
              lastGroupOnThisPage = grp;

              if (!item.isFree && item.batchKey) {
                const batch = batchByKey.get(item.batchKey);
                const isContinuation = seenBatches.has(item.batchKey);
                seenBatches.add(item.batchKey);

                if (batch) {
                  elements.push(
                    <tr key={`sub-${item.num}-${batch.key}`}>
                      <td colSpan={columns.length} style={lotSubheaderTd}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={lotSubNum}>LOTE {batch.code.replace('L', '')}</span>
                            <span style={{ fontSize: 8.4, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.2 }}>
                              {batch.name}
                              {isContinuation
                                ? ' (continuación)'
                                : ` · ${batch.pending} ${isClosed ? 'en orden' : 'pendiente(s)'}${batch.overdue > 0 ? ` (${batch.overdue} atrasada)` : ''}`}
                            </span>
                          </div>
                          <span style={{ fontSize: 7.3, fontWeight: 700, color: '#d1d5db' }}>Cría nace aquí</span>
                        </div>
                      </td>
                    </tr>
                  );
                }
              } else if (item.isFree) {
                const isContinuation = seenFreeHeader;
                seenFreeHeader = true;
                elements.push(
                  <tr key={`sub-free-${item.num}`}>
                    <td colSpan={columns.length} style={lotSubheaderTd}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={lotSubNum}>LIBRES</span>
                          <span style={{ fontSize: 8.4, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.2 }}>
                            Partos fuera de la orden{isContinuation ? ' (cont.)' : ''}
                          </span>
                        </div>
                        <span style={{ fontSize: 7.3, fontWeight: 700, color: '#d1d5db' }}>Marcar X en Fuera orden</span>
                      </div>
                    </td>
                  </tr>
                );
              }
            }

            elements.push(
              <tr key={`row-${item.num}`}>{columns.map((col) => renderCell(col, item))}</tr>
            );

            return elements;
          })}
        </tbody>
      </table>
    </>
  );
};

export default Par01Grid;
