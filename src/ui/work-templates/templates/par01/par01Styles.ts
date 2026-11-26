import type React from 'react';

/**
 * Monochrome laser-print styling for PAR-01, matching the ING-03 family: black, white and greys
 * only, state communicated via explicit labels and borders rather than colour.
 */
export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

export const tableSx: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  tableLayout: 'fixed',
  color: '#000'
};

export const bandTable: React.CSSProperties = { ...tableSx, border: '2px solid #000' };

export const cell: React.CSSProperties = { border: '1px solid #000', padding: '3px 7px', verticalAlign: 'middle' };

export const bandHead: React.CSSProperties = {
  ...cell,
  background: '#000',
  color: '#fff',
  fontWeight: 900,
  textTransform: 'uppercase',
  fontSize: 8,
  letterSpacing: 0.3,
  textAlign: 'center'
};

export const fieldHead: React.CSSProperties = {
  ...cell,
  background: '#e5e7eb',
  color: '#000',
  fontWeight: 900,
  textTransform: 'uppercase',
  fontSize: 8,
  letterSpacing: 0.2
};

export const codeCell: React.CSSProperties = {
  ...cell,
  border: '2px solid #000',
  textAlign: 'center',
  fontFamily: MONO,
  fontWeight: 900,
  color: '#000',
  whiteSpace: 'nowrap'
};

export const roundDateCell: React.CSSProperties = {
  ...codeCell,
  border: '2.5px solid #000',
  background: '#f8fafc',
  fontWeight: 800
};

export const renspaBadge: React.CSSProperties = {
  display: 'inline-block',
  fontFamily: MONO,
  background: '#e5e7eb',
  border: '1px solid #000',
  padding: '1px 5px',
  fontWeight: 900,
  fontSize: 8,
  marginTop: 2
};

export const draftBanner: React.CSSProperties = {
  border: '2px dashed #000',
  background: 'repeating-linear-gradient(-45deg, #f3f4f6, #f3f4f6 6px, #e5e7eb 6px, #e5e7eb 12px)',
  textAlign: 'center',
  fontWeight: 900,
  fontSize: 9.5,
  letterSpacing: 0.6,
  textTransform: 'uppercase',
  padding: '4px 8px',
  marginBottom: 6,
  color: '#000'
};

export const closedBanner: React.CSSProperties = {
  border: '1.5px solid #000',
  background: '#f3f4f6',
  textAlign: 'center',
  fontWeight: 900,
  fontSize: 9,
  letterSpacing: 0.5,
  textTransform: 'uppercase',
  padding: '3.5px 8px',
  marginBottom: 6,
  color: '#000'
};

export const lotVisitRowCell: React.CSSProperties = {
  ...cell,
  background: '#f8fafc',
  borderTop: '1.8px solid #000',
  padding: '4.5px 8px'
};

export const lotVisitBadge: React.CSSProperties = {
  background: '#000',
  color: '#fff',
  fontFamily: MONO,
  fontSize: 7.4,
  fontWeight: 900,
  letterSpacing: 0.35,
  padding: '2px 6px',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
  flexShrink: 0,
  marginTop: 1
};

export const lotChipStyle = (onThisPage: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  padding: '1px 5px',
  fontSize: 8.3,
  whiteSpace: 'nowrap',
  border: onThisPage ? '1.3px solid #000' : '1.2px dashed #94a3b8',
  background: onThisPage ? '#ffffff' : '#f1f5f9',
  color: onThisPage ? '#000' : '#475569'
});

export const lotPageTag: React.CSSProperties = {
  fontFamily: MONO,
  fontSize: 7.3,
  fontWeight: 900,
  background: '#e5e7eb',
  color: '#000',
  padding: '0 3px'
};

export const orderStatusPill: React.CSSProperties = {
  fontFamily: MONO,
  fontSize: 7.6,
  fontWeight: 900,
  border: '1.5px solid #000',
  background: '#e5e7eb',
  color: '#000',
  padding: '2px 6px',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
  flexShrink: 0
};

export const breedStrip: React.CSSProperties = {
  border: '1.5px solid #000',
  background: '#fff',
  padding: '3.5px 8px',
  marginBottom: 6,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
  fontSize: 8.6,
  color: '#000'
};

export const actTag = (write: boolean): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: 6.9,
  fontWeight: 900,
  padding: '1px 5px',
  border: '1px solid #000',
  whiteSpace: 'nowrap',
  textTransform: 'uppercase',
  display: 'inline-block',
  background: write ? '#000' : '#e5e7eb',
  color: write ? '#fff' : '#000'
});

export const refCode: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 14,
  height: 14,
  padding: '0 3px',
  border: '1.5px solid #000',
  background: '#fff',
  color: '#000',
  fontFamily: MONO,
  fontWeight: 900,
  fontSize: 7.8,
  lineHeight: 1
};

export const instructionsStrip: React.CSSProperties = {
  border: '1.5px solid #000',
  background: '#f3f4f6',
  padding: '3px 7px',
  fontSize: 8.1,
  fontWeight: 700,
  color: '#000',
  lineHeight: 1.3,
  marginBottom: 6
};

export const markBox: React.CSSProperties = {
  width: 13,
  height: 13,
  border: '1.3px solid #000',
  margin: '0 auto',
  background: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 10,
  fontWeight: 900,
  lineHeight: 1,
  flexShrink: 0
};

export const overdueTag: React.CSSProperties = {
  display: 'block',
  fontFamily: MONO,
  fontSize: 6,
  fontWeight: 800,
  color: '#6b7280',
  lineHeight: 1,
  whiteSpace: 'nowrap'
};

export const naCell: React.CSSProperties = {
  background: 'repeating-linear-gradient(-45deg, #f1f5f9, #f1f5f9 3px, #e2e8f0 3px, #e2e8f0 5px)',
  color: '#64748b',
  fontSize: 7.5,
  fontWeight: 800,
  textAlign: 'center'
};

export const lotSubheaderTd: React.CSSProperties = {
  background: '#111827',
  color: '#fff',
  border: '1.5px solid #000',
  padding: '3px 7px',
  height: 'auto',
  textAlign: 'left'
};

export const lotSubNum: React.CSSProperties = {
  display: 'inline-block',
  background: '#fff',
  color: '#000',
  fontFamily: MONO,
  fontWeight: 900,
  fontSize: 7.8,
  padding: '1px 5px'
};

export const FREE_ROW_BG = '#eceff3';
