import React, { useMemo } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import type { EntryOrder } from '@/features/entry-orders/types';
import Ing02PageHeader from './Ing02PageHeader';
import Ing02DestinationBand from './Ing02DestinationBand';
import Ing02TroopGrids from './Ing02TroopGrids';
import { ing02SheetModelOf } from './ing02SheetModel';
import { GridTitle, gridSx, headRowSx, mutedCellSx, valueCellSx } from './ing02SheetParts';

interface Ing02PageProps {
	code: string;
	title: string;
	/** Null prints the sheet blank, to fill in by hand. */
	order: EntryOrder | null;
}

const number = (n: number) => String(n).replace('.', ',');

/**
 * The single A4 page of the ING-02, the document of a purchase. The order is born without caravans
 * — they arrive with each DTE — so the sheet holds the purchase as the screen declares it: who sells,
 * the troop by category and by breed, the approximate weight, and, printed from an order, where the
 * troop goes. Blank, it is the same paper to fill in by hand (at the auction) and scan.
 */
export const Ing02Page: React.FC<Ing02PageProps> = ({ code, title, order }) => {
	const model = useMemo(() => (order ? ing02SheetModelOf(order) : null), [order]);

	return (
		<Paper
			className="print-page"
			elevation={0}
			sx={{
				p: '9mm',
				width: '210mm',
				maxWidth: '100%',
				mx: 'auto',
				minHeight: '297mm',
				bgcolor: '#ffffff',
				borderRadius: '4px',
				boxShadow: '0 20px 50px rgba(0,0,0,0.05)',
				border: '1px solid #d8dde6',
				boxSizing: 'border-box',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				'@media print': { boxShadow: 'none', border: 'none', borderRadius: 0, p: '9mm', m: 0, minHeight: '297mm', height: '297mm' }
			}}
		>
			<Box>
				<Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Box>
						<Typography
							variant="h4"
							sx={{ fontWeight: 900, color: '#000', letterSpacing: '-1px', textTransform: 'uppercase', fontSize: '1.3rem' }}
						>
							{title}
						</Typography>
						<Typography variant="body2" sx={{ color: '#444', fontWeight: 600, mt: -0.5, fontSize: '0.7rem' }}>
							Compra de hacienda externa • Nace sin caravanas: se registran al recibir cada DTE (obligatorio)
						</Typography>
					</Box>
					<Typography variant="caption" sx={{ fontWeight: 800, color: '#000', fontSize: '0.62rem', textAlign: 'right' }}>
						DOCUMENTO DE REGISTRO OFICIAL
					</Typography>
				</Box>

				<Ing02PageHeader code={code} order={order} />

				{model && <Ing02DestinationBand destination={model.destination} />}

				<Ing02TroopGrids model={model} />

				<Table sx={gridSx}>
					<TableHead>
						<GridTitle colSpan={model ? 3 : 2}>Peso</GridTitle>
						<TableRow sx={headRowSx}>
							<TableCell sx={{ width: model ? '36%' : '50%' }}>Peso aproximado (kg / cab.)</TableCell>
							<TableCell sx={{ width: model ? '26%' : '50%' }}>Desbaste % (opcional)</TableCell>
							{model && <TableCell>Total estimado en pie</TableCell>}
						</TableRow>
					</TableHead>
					<TableBody>
						<TableRow>
							<TableCell sx={valueCellSx}>{order ? (order.estimated_weight != null ? `${number(order.estimated_weight)} kg` : '—') : ''}</TableCell>
							<TableCell sx={{ ...valueCellSx, ...(order && order.shrink_percent == null ? mutedCellSx : {}) }}>
								{order ? (order.shrink_percent != null ? `${number(order.shrink_percent)} %` : 'Sin declarar') : ''}
							</TableCell>
							{model && <TableCell sx={valueCellSx}>{model.totalWeight ?? '—'}</TableCell>}
						</TableRow>
					</TableBody>
				</Table>

				{model?.legacy && (
					<Box sx={{ border: '1px dashed #000', px: 1, py: 0.5, mb: 1, fontSize: '0.62rem', color: '#000' }}>
						<strong>Datos históricos de la compra:</strong> {model.legacy}
					</Box>
				)}

				<Table sx={gridSx}>
					<TableHead>
						<TableRow sx={headRowSx}>
							<TableCell>Observaciones (opcional)</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						<TableRow>
							<TableCell sx={{ height: `${order ? 54 : 72}px !important`, verticalAlign: 'top', fontWeight: 600 }}>{order?.observations ?? ''}</TableCell>
						</TableRow>
					</TableBody>
				</Table>
			</Box>

			<Box sx={{ mt: 1.5 }}>
				<table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', border: '1.5px solid #000', color: '#000' }}>
					<tbody>
						<tr>
							{['Firma y Aclaración: Comprador', 'Firma y Aclaración: Responsable de la Recepción'].map((label) => (
								<td
									key={label}
									style={{ border: '1px solid #000', padding: '10px 12px 4px 12px', width: '50%', height: 40, verticalAlign: 'bottom' }}
								>
									<div style={{ borderTop: '1px dashed #000', paddingTop: '4px', textAlign: 'center' }}>
										<Typography variant="caption" sx={{ fontWeight: 800, color: '#000', fontSize: '0.6rem' }}>
											{label}
										</Typography>
									</div>
								</td>
							))}
						</tr>
					</tbody>
				</table>
				<Box sx={{ pt: 1, borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Typography variant="caption" sx={{ color: '#666', fontStyle: 'italic', fontSize: '0.62rem' }}>
						Orden de Ingreso de Hacienda Externa ({code}){order && order.status !== 'DRAFT' ? ` • Orden ${order.code}` : ''} • Jhoangel AI
						Microservice
					</Typography>
					<Typography variant="caption" sx={{ color: '#333', fontWeight: 700, fontSize: '0.62rem' }}>
						HOJA 1 DE 1
					</Typography>
				</Box>
			</Box>
		</Paper>
	);
};

export default Ing02Page;
