import React from 'react';
import type { EntryOrder, EntryOrderReceiptSheet } from '@/features/entry-orders/types';
import { ing03Day, type Ing03SheetModel } from './ing03SheetModel';
import {
	avgCell,
	avgHead,
	bandHead,
	bandTable,
	cell,
	codeCell,
	dteCell,
	fieldHead,
	MONO,
	renspaBadge
} from './ing03Styles';

interface Ing03HeaderProps {
	code: string;
	order: EntryOrder;
	sheet: EntryOrderReceiptSheet;
	model: Ing03SheetModel;
	pageNumber: number;
	landscape: boolean;
}

/**
 * What identifies an ING-03 page — order, template, sheet R-number, "Hoja N de M", DTE with its
 * date — the seller with the RENSPA of origin, and what the chute fills once: the reception date and,
 * weighed by average with one category, that average. A sheet that identifies head already received
 * prints the day they arrived instead of a date to write.
 */
export const Ing03Header: React.FC<Ing03HeaderProps> = ({ code, order, sheet, model, pageNumber, landscape }) => {
	const averagedOne = model.averaged && model.categories.length === 1;
	const arrived = model.identifying ? ing03Day(model.dte?.heads_received_at) : null;
	const dteDate = ing03Day(model.dte?.dte_date);
	const origin = `${order.provider.name ?? '—'} · ${order.farm.name ?? '—'}`;
	const pageLabel = `HOJA ${pageNumber} DE ${sheet.page_count}`;
	const dateValue = arrived ?? (landscape ? '__ / __ / ____' : '____ / ____ / ______');
	const dateLabel = arrived ? 'Llegaron el' : 'Fecha de recepción';
	const dateCell: React.CSSProperties = {
		...cell,
		fontFamily: MONO,
		fontWeight: 700,
		textAlign: 'center',
		fontSize: landscape ? 11 : 11.3,
		background: arrived ? '#e5e7eb' : '#fff'
	};

	if (landscape) {
		return (
			<table style={{ ...bandTable, marginBottom: 6 }}>
				<tbody>
					<tr>
						<td style={{ ...bandHead, width: '24%' }}>Orden de ingreso</td>
						<td style={{ ...bandHead, width: '11%' }}>Template code</td>
						<td style={{ ...bandHead, width: '12%' }}>Hoja de rec.</td>
						<td style={{ ...bandHead, width: '13%' }}>Hoja N de M</td>
						<td style={{ ...bandHead, width: '16%' }}>N° de DTE</td>
						<td style={{ ...fieldHead, width: averagedOne ? '13%' : '24%', textAlign: 'center' }}>
							{dateLabel}
						</td>
						{averagedOne && <td style={{ ...avgHead, width: '11%' }}>Peso prom. (kg)</td>}
					</tr>
					<tr style={{ height: 26 }}>
						<td style={{ ...codeCell, fontSize: 12 }}>{order.code}</td>
						<td style={{ ...codeCell, fontSize: 12 }}>{code}</td>
						<td style={{ ...codeCell, fontSize: 12 }}>{sheet.label}</td>
						<td style={{ ...codeCell, fontSize: 11 }}>{pageLabel}</td>
						<td style={{ ...dteCell, fontSize: 11.5 }}>
							{sheet.dte_number}{' '}
							{dteDate && (
								<span style={{ fontSize: 7.4, fontWeight: 700, color: '#374151' }}>({dteDate})</span>
							)}
						</td>
						<td style={dateCell}>{dateValue}</td>
						{averagedOne && <td style={{ ...avgCell, fontSize: 11.5 }}>_____ kg</td>}
					</tr>
					<tr>
						<td
							colSpan={averagedOne ? 5 : 4}
							style={{ ...cell, fontSize: 8.9 }}
						>
							<span
								style={{
									fontWeight: 900,
									textTransform: 'uppercase',
									fontSize: 7.6,
									color: '#374151',
									marginRight: 6
								}}
							>
								Proveedor · Establecimiento · RENSPA
							</span>
							<strong>{origin}</strong>
						</td>
						<td
							colSpan={2}
							style={{ ...cell, textAlign: 'center' }}
						>
							<span style={{ ...renspaBadge, marginTop: 0 }}>RENSPA {order.farm.renspa ?? '—'}</span>
						</td>
					</tr>
				</tbody>
			</table>
		);
	}

	return (
		<>
			<table style={{ ...bandTable, marginBottom: 7 }}>
				<tbody>
					<tr>
						<td style={{ ...bandHead, width: '36%' }}>Orden de ingreso</td>
						<td style={{ ...bandHead, width: '16%' }}>Template code</td>
						<td style={{ ...bandHead, width: '24%' }}>Hoja de recepción</td>
						<td style={{ ...bandHead, width: '24%' }}>Hoja N de M</td>
					</tr>
					<tr style={{ height: 26 }}>
						<td style={{ ...codeCell, fontSize: 13 }}>{order.code}</td>
						<td style={{ ...codeCell, fontSize: 13 }}>{code}</td>
						<td style={{ ...codeCell, fontSize: 13 }}>{sheet.label}</td>
						<td style={{ ...codeCell, fontSize: 12 }}>{pageLabel}</td>
					</tr>
				</tbody>
			</table>

			<table style={{ ...bandTable, marginBottom: 7 }}>
				<tbody>
					<tr>
						<td style={{ ...bandHead, width: averagedOne ? '24%' : '28%' }}>N° de DTE</td>
						<td style={{ ...fieldHead, width: averagedOne ? '34%' : '47%' }}>
							Proveedor · Establecimiento · RENSPA
						</td>
						<td style={{ ...fieldHead, width: averagedOne ? '22%' : '25%' }}>{dateLabel}</td>
						{averagedOne && <td style={{ ...avgHead, width: '20%' }}>Peso promedio (kg)</td>}
					</tr>
					<tr style={{ height: 35 }}>
						<td style={{ ...dteCell, fontSize: 12 }}>
							<div>{sheet.dte_number}</div>
							{dteDate && (
								<div style={{ fontSize: 7.6, fontWeight: 700, color: '#374151', marginTop: 1 }}>
									Emitido {dteDate}
								</div>
							)}
						</td>
						<td style={cell}>
							<div style={{ fontWeight: 700, fontSize: 10.1 }}>{origin}</div>
							<div>
								<span style={renspaBadge}>RENSPA {order.farm.renspa ?? '—'}</span>
							</div>
						</td>
						<td style={dateCell}>{dateValue}</td>
						{averagedOne && <td style={{ ...avgCell, fontSize: 12 }}>_____ kg</td>}
					</tr>
				</tbody>
			</table>
		</>
	);
};

export default Ing03Header;
