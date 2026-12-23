import type React from 'react';

/**
 * The ING-03 is printed on a monochrome laser: black, white and greys only, the state told by
 * labels (FIJO, ANOTAR) and borders, never by colour. Sizes in px follow the canonical prototype
 * (docs/planillas/ING_002_003_ANALISIS/ing03_definitiva.html).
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
	fontSize: 8.3,
	letterSpacing: 0.3,
	textAlign: 'center'
};

export const fieldHead: React.CSSProperties = {
	...cell,
	background: '#e5e7eb',
	fontWeight: 900,
	textTransform: 'uppercase',
	fontSize: 8.1
};

export const codeCell: React.CSSProperties = {
	...cell,
	border: '2px solid #000',
	textAlign: 'center',
	fontFamily: MONO,
	fontWeight: 900,
	whiteSpace: 'nowrap'
};

export const dteCell: React.CSSProperties = { ...codeCell, border: '2.5px solid #000', background: '#f8fafc' };

export const avgHead: React.CSSProperties = { ...bandHead, fontSize: 8.1 };

export const avgCell: React.CSSProperties = {
	...codeCell,
	border: '2.5px solid #000',
	background: '#fff',
	textAlign: 'right',
	fontWeight: 800
};

export const renspaBadge: React.CSSProperties = {
	display: 'inline-block',
	fontFamily: MONO,
	background: '#e5e7eb',
	border: '1px solid #000',
	padding: '1px 5px',
	fontWeight: 900,
	fontSize: 8.2,
	marginTop: 2
};

/** FIJO / ANOTAR / MARCAR M/H: what the chute does with a datum. */
export const actTag = (write: boolean): React.CSSProperties => ({
	fontFamily: MONO,
	fontSize: 6.8,
	fontWeight: 900,
	padding: '0.5px 4px',
	border: '1px solid #000',
	whiteSpace: 'nowrap',
	display: 'inline-block',
	background: write ? '#000' : '#e5e7eb',
	color: write ? '#fff' : '#000'
});

/** A code written on the lines: category number, breed letter, lot (L1). */
export const refCode: React.CSSProperties = {
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	minWidth: 15,
	height: 15,
	padding: '0 3px',
	border: '1.5px solid #000',
	background: '#fff',
	fontFamily: MONO,
	fontWeight: 900,
	fontSize: 8.5,
	lineHeight: 1,
	marginRight: 4
};

export const refQty: React.CSSProperties = { fontWeight: 700, color: '#374151', fontSize: 8.3 };

/** The empty square marked with an X: 13 px (~3.5 mm), big enough to mark at the chute and to read. */
export const markBox: React.CSSProperties = {
	width: 13,
	height: 13,
	border: '1.3px solid #000',
	margin: '0 auto',
	background: '#fff'
};

export const instructionsStrip: React.CSSProperties = {
	border: '1.5px solid #000',
	background: '#f3f4f6',
	padding: '3px 7px',
	fontSize: 8.6,
	fontWeight: 700,
	lineHeight: 1.3,
	marginBottom: 6
};

/** Free lines, for animals of more. */
export const FREE_ROW_BG = '#eceff3';
