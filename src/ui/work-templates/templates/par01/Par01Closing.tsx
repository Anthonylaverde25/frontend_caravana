import React from 'react';
import { cell, MONO, tableSx } from './par01Styles';

interface Par01ClosingProps {
  code: string;
  orderCode: string;
  isBlank: boolean;
  isClosed: boolean;
  isLast: boolean;
  expectedCount: number;
  pageNumber: number | null;
  pageTotal: number | null;
  landscape: boolean;
}

const closingCell: React.CSSProperties = {
  ...cell,
  padding: '3px 6px',
  fontSize: 7.9,
  fontWeight: 800,
  color: '#000',
  background: '#f8fafc'
};

const blank: React.CSSProperties = {
  display: 'inline-block',
  minWidth: 24,
  borderBottom: '1.5px solid #000',
  textAlign: 'center',
  fontFamily: MONO,
  fontWeight: 900,
  fontSize: 9.4,
  marginLeft: 3,
  padding: '0 2px'
};

/**
 * Closing checksum strip + observations box (last page) + signatures and footer identity.
 * Used as a non-blocking cross-check against OCR row counts in ScanPar01Workspace.
 */
export const Par01Closing: React.FC<Par01ClosingProps> = ({
  code,
  orderCode,
  isBlank,
  isClosed,
  isLast,
  expectedCount,
  pageNumber,
  pageTotal,
  landscape
}) => {
  const pageText = !isBlank && pageNumber && pageTotal ? `Hoja ${pageNumber} de ${pageTotal}` : 'Hoja ___ de ___';
  const identity = `${orderCode || 'SIN ORDEN'} · ${pageText}`;

  return (
    <>
      {!isClosed && (
        <table style={{ ...tableSx, border: '1.5px solid #000', marginTop: 5 }}>
          <tbody>
            {isLast ? (
              <tr>
                <td style={{ ...closingCell, width: '19%' }}>
                  Pendientes: <strong>{isBlank ? '—' : expectedCount}</strong>
                </td>
                <td style={{ ...closingCell, width: '16%', background: '#fff' }}>
                  Parieron (V): <span style={blank} />
                </td>
                <td style={{ ...closingCell, width: '17%', background: '#fff' }}>
                  Nac. muerto: <span style={blank} />
                </td>
                <td style={{ ...closingCell, width: '16%', background: '#fff' }}>
                  Murió pie: <span style={blank} />
                </td>
                <td style={{ ...closingCell, width: '16%', background: '#fff' }}>
                  Atrasada (N): <span style={blank} />
                </td>
                <td style={{ ...closingCell, width: '16%', background: isBlank ? '#f8fafc' : '#fff' }}>
                  Fuera orden: {isBlank ? '—' : <span style={blank} />}
                </td>
              </tr>
            ) : (
              <tr>
                <td style={{ ...closingCell, width: '55%' }}>
                  Hoja intermedia ({pageText}) · Continuación de la orden en la hoja siguiente
                </td>
                <td style={{ ...closingCell, width: '45%', background: '#fff' }}>
                  Novedades marcadas en esta página: <span style={blank} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {isLast && !isClosed && (
        <table style={{ ...tableSx, border: '1.5px solid #000', marginTop: 4 }}>
          <thead>
            <tr>
              <th
                style={{
                  ...cell,
                  background: '#e5e7eb',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  fontSize: 7.8,
                  textAlign: 'left',
                  padding: '3px 6px'
                }}
              >
                Observaciones de la recorrida (opcional)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ ...cell, height: landscape ? 22 : 26 }} />
            </tr>
          </tbody>
        </table>
      )}

      <div style={{ marginTop: landscape ? 6 : 8 }}>
        <table style={{ ...tableSx, border: '1.5px solid #000', marginBottom: 4 }}>
          <tbody>
            <tr>
              {['Firma y Aclaración: Recorredor', 'Firma y Aclaración: Responsable de la Parición'].map((label) => (
                <td
                  key={label}
                  style={{
                    ...cell,
                    padding: landscape ? '8px 12px 4px 12px' : '10px 12px 4px 12px',
                    width: '50%',
                    height: landscape ? 30 : 34,
                    verticalAlign: 'bottom'
                  }}
                >
                  <div style={{ borderTop: '1px dashed #000', paddingTop: 3, textAlign: 'center', fontWeight: 800, fontSize: 8.3 }}>
                    {label}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        <div style={{ borderTop: '1px solid #999', paddingTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 8.8 }}>
          <span style={{ color: '#444', fontStyle: 'italic' }}>
            Planilla de Parición ({code}){orderCode ? ` • Orden ${orderCode}` : ''} • Jhoangel AI Microservice
          </span>
          <span style={{ color: '#000', fontWeight: 700, fontFamily: MONO }}>{identity}</span>
        </div>
      </div>
    </>
  );
};

export default Par01Closing;
