import React from 'react';
import { Paper } from '@mui/material';
import type { PageOrientation } from '@/contexts/WorkTemplatePrintContext';
import type { EntryOrder, EntryOrderReceiptSheet } from '@/features/entry-orders/types';
import Ing03Grid from './Ing03Grid';
import Ing03Header from './Ing03Header';
import Ing03TroopTable from './Ing03TroopTable';
import { Ing03Closing, Ing03Signatures } from './Ing03Closing';
import { ing03ColumnsOf, ing03InstructionsOf } from './ing03Columns';
import type { Ing03SheetModel } from './ing03SheetModel';
import { cell, instructionsStrip, MONO, tableSx } from './ing03Styles';

export interface Ing03PageProps {
	code: string;
	title: string;
	order: EntryOrder;
	sheet: EntryOrderReceiptSheet;
	model: Ing03SheetModel;
	/** Lines of this page. */
	rows: number;
	firstRowNumber: number;
	pageNumber: number;
	/** Portrait whenever the columns fit; landscape when written words leave no room. */
	orientation?: PageOrientation;
}

/**
 * Weighed by average with several categories: one PESO PROMEDIO per category, above the grid, so
 * each animal takes the average of its own category.
 */
const CategoryAverages: React.FC<{ model: Ing03SheetModel }> = ({ model }) => (
	<table style={{ ...tableSx, border: '2px solid #000', marginBottom: 6 }}>
		<tbody>
			<tr>
				<td
					style={{
						...cell,
						background: '#000',
						color: '#fff',
						fontWeight: 900,
						fontSize: 7.8,
						textTransform: 'uppercase',
						width: '22%'
					}}
				>
					Peso promedio por categoría (kg)
				</td>
				{model.categories.map((category) => (
					<td
						key={category.position}
						style={{ ...cell, fontSize: 9.5, fontWeight: 700 }}
					>
						{category.position} · {category.name}{' '}
						<span style={{ fontFamily: MONO, fontWeight: 800, float: 'right' }}>_____ kg</span>
					</td>
				))}
			</tr>
		</tbody>
	</table>
);

/**
 * One A4 page of the ING-03, the receipt sheet of a DTE (an appendix of the ING-02): the identity of
 * the page, the TROPA table with what to write and where each animal goes, one line of instructions,
 * the grid — one ~8 mm line per animal — and the closing control; the last page also takes the
 * observations. Printed black on white, the state told by labels and borders.
 */
export const Ing03Page: React.FC<Ing03PageProps> = ({
	code,
	title,
	order,
	sheet,
	model,
	rows,
	firstRowNumber,
	pageNumber,
	orientation = 'portrait'
}) => {
	const landscape = orientation === 'landscape';
	const last = pageNumber === sheet.page_count;
	const lines = Array.from({ length: rows }, (_, index) => firstRowNumber + index);
	const identity = `${order.code} · DTE ${sheet.dte_number ?? '—'} · ${sheet.label} · Hoja ${pageNumber} de ${sheet.page_count}`;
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
				bgcolor: '#fff',
				color: '#000',
				fontFamily:
					'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
				borderRadius: '4px',
				border: '1px solid #d8dde6',
				boxShadow: '0 20px 50px rgba(0,0,0,0.05)',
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
								fontSize: landscape ? 16 : 18
							}}
						>
							{title}
						</h2>
						<div style={{ color: '#333', fontWeight: 600, fontSize: 9.8, marginTop: 2 }}>
							Anexo de la ING-02 de la orden {order.code} • Los datos de la compra están en la orden
						</div>
					</div>
					<div style={{ fontWeight: 800, fontSize: 9, textAlign: 'right', letterSpacing: 0.3 }}>
						DOCUMENTO DE REGISTRO OFICIAL
					</div>
				</div>

				<Ing03Header
					code={code}
					order={order}
					sheet={sheet}
					model={model}
					pageNumber={pageNumber}
					landscape={landscape}
				/>
				<Ing03TroopTable
					model={model}
					landscape={landscape}
				/>
				{model.averaged && model.categories.length > 1 && <CategoryAverages model={model} />}

				<div style={instructionsStrip}>{ing03InstructionsOf(model)}</div>
				<Ing03Grid
					columns={ing03ColumnsOf(model, landscape)}
					lines={lines}
					expected={sheet.expected_head_count}
					landscape={landscape}
				/>
				<Ing03Closing
					model={model}
					declared={sheet.dte_head_count}
					last={last}
					landscape={landscape}
				/>
			</div>

			<div style={{ marginTop: landscape ? 6 : 10 }}>
				<Ing03Signatures
					identity={identity}
					code={code}
					landscape={landscape}
				/>
			</div>
		</Paper>
	);
};

export default Ing03Page;
