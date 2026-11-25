import React from 'react';
import type { Ing03SheetModel } from './ing03SheetModel';
import { cell, MONO, tableSx } from './ing03Styles';

const closingCell: React.CSSProperties = { ...cell, fontSize: 8.4, fontWeight: 800, background: '#f8fafc' };
const blank: React.CSSProperties = {
	display: 'inline-block',
	minWidth: 34,
	borderBottom: '1.5px solid #000',
	textAlign: 'center',
	fontFamily: MONO,
	fontWeight: 900,
	fontSize: 9.8,
	marginLeft: 4,
	padding: '0 3px'
};

interface Ing03ClosingProps {
	model: Ing03SheetModel;
	/** Head the DTE declares. */
	declared: number;
	last: boolean;
	landscape: boolean;
}

/**
 * The closing control under the grid, a checksum the scan compares with the caravans it read (never a
 * block). The last page counts the DTE: total received and dead or fallen on the trip — or, on a sheet
 * that identifies head already received, how many of them got their caravan. Other pages count only
 * their own caravans, to find the page a reading missed. The last page also takes the observations.
 */
export const Ing03Closing: React.FC<Ing03ClosingProps> = ({ model, declared, last, landscape }) => {
	const { toIdentify } = model;

	return (
		<>
			<table style={{ ...tableSx, border: '1.5px solid #000', marginTop: 5 }}>
				<tbody>
					<tr>
						{!last ? (
							<td style={{ ...closingCell, background: '#fff' }}>
								Caravanas en esta página: <span style={blank} />
							</td>
						) : model.identifying ? (
							<>
								<td style={{ ...closingCell, width: '40%' }}>
									Por identificar: <strong>{toIdentify} cab.</strong>
								</td>
								<td style={{ ...closingCell, background: '#fff' }}>
									Identificadas: <span style={blank} /> cab.
								</td>
							</>
						) : (
							<>
								<td style={{ ...closingCell, width: '28%' }}>
									Declaradas DTE: <strong>{declared} cab.</strong>
								</td>
								<td style={{ ...closingCell, width: '36%', background: '#fff' }}>
									Total recibidas: <span style={blank} /> cab.
								</td>
								<td style={{ ...closingCell, width: '36%', background: '#fff' }}>
									Muertos / caídos en viaje: <span style={blank} />
								</td>
							</>
						)}
					</tr>
				</tbody>
			</table>
			{last && (
				<table style={{ ...tableSx, border: '1.5px solid #000', marginTop: 4 }}>
					<thead>
						<tr>
							<th
								style={{
									...cell,
									background: '#e5e7eb',
									fontWeight: 800,
									textTransform: 'uppercase',
									fontSize: 8,
									textAlign: 'left'
								}}
							>
								{model.identifying
									? 'Observaciones de la identificación (opcional)'
									: 'Observaciones de la recepción (opcional)'}
							</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td style={{ ...cell, height: landscape ? 24 : 32 }} />
						</tr>
					</tbody>
				</table>
			)}
		</>
	);
};

interface Ing03SignaturesProps {
	identity: string;
	code: string;
	landscape: boolean;
}

/** Signatures of the chute and of whoever receives, and the identity of the page at the foot. */
export const Ing03Signatures: React.FC<Ing03SignaturesProps> = ({ identity, code, landscape }) => (
	<>
		<table style={{ ...tableSx, border: '1.5px solid #000' }}>
			<tbody>
				<tr>
					{['Firma y Aclaración: Encargado de Manga', 'Firma y Aclaración: Responsable de la Recepción'].map(
						(label) => (
							<td
								key={label}
								style={{
									...cell,
									padding: '10px 12px 4px 12px',
									width: '50%',
									height: landscape ? 32 : 38,
									verticalAlign: 'bottom'
								}}
							>
								<div
									style={{
										borderTop: '1px dashed #000',
										paddingTop: 3,
										textAlign: 'center',
										fontWeight: 800,
										fontSize: 8.5
									}}
								>
									{label}
								</div>
							</td>
						)
					)}
				</tr>
			</tbody>
		</table>
		<div
			style={{
				borderTop: '1px solid #999',
				paddingTop: 4,
				marginTop: landscape ? 4 : 6,
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center',
				fontSize: 9
			}}
		>
			<span style={{ color: '#444', fontStyle: 'italic' }}>
				Recepción de DTE ({code}) • Anexo de ING-02 • Jhoangel AI Microservice
			</span>
			<span style={{ color: '#000', fontWeight: 700, fontFamily: 'monospace' }}>{identity}</span>
		</div>
	</>
);
