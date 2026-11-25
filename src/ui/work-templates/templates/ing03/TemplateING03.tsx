import React, { useEffect } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';
import { useWorkTemplatePrint } from '@/contexts/WorkTemplatePrintContext';
import { useMarkReceiptSheetPrinted } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import Ing03Page from './Ing03Page';
import { ing03FitsPortrait } from './ing03Columns';
import { ing03SheetModelOf } from './ing03SheetModel';
import { ING03_ROWS_PER_PAGE, useIng03Sheet } from './useIng03Sheet';

/**
 * ING-03 printable sheet: the receipt sheet of a DTE, an appendix of the ING-02. It is born from a
 * DTE with head in transit — one blank line each, where the chute writes the caravans — so it is
 * opened from the order ("Hoja ING-03" on the DTE). A replaced or processed sheet is only looked up: what goes out to the chute is the active one.
 * It prints portrait whenever its columns keep the room a handwritten value needs, landscape when
 * words to write (breed, coat, category) leave no room — as chosen in the toolbar otherwise.
 */
export const TemplateING03: React.FC = () => {
	const { template, printAreaRef, setOnPrinted, setPrintLock, pageOrientation, setPageOrientation } =
		useWorkTemplatePrint();
	const { order, sheet, isLoading } = useIng03Sheet();
	const { mutate: markPrinted } = useMarkReceiptSheetPrinted();
	const model = order && sheet ? ing03SheetModelOf(order, sheet) : null;
	const fitsPortrait = !model || ing03FitsPortrait(model);

	// Each sheet opens portrait when its columns fit (the comfortable one at the chute); landscape only
	// when they do not. The toolbar can still turn a sheet that fits to landscape.
	useEffect(() => {
		setPageOrientation(fitsPortrait ? 'portrait' : 'landscape');
	}, [sheet?.id, fitsPortrait, setPageOrientation]);

	// The paper is recorded when it actually goes out — printed or downloaded — never on opening.
	useEffect(() => {
		setOnPrinted(order && sheet?.is_active ? () => markPrinted({ id: order.id, sheetId: sheet.id }) : null);

		return () => setOnPrinted(null);
	}, [order, sheet, setOnPrinted, markPrinted]);

	useEffect(() => {
		setPrintLock(
			!sheet
				? 'La ING-03 se genera desde la orden de ingreso: "Hoja ING-03" en el DTE.'
				: sheet.status === 'REPLACED'
					? `La hoja ${sheet.label} fue reemplazada: imprimí la más nueva.`
					: sheet.status === 'PROCESSED'
						? `La hoja ${sheet.label} ya se procesó: es sólo de consulta.`
						: null
		);

		return () => setPrintLock(null);
	}, [sheet, setPrintLock]);

	if (isLoading) {
		return (
			<Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
				<CircularProgress size={28} />
			</Box>
		);
	}

	if (!order || !sheet || !model) {
		return (
			<Alert
				severity="info"
				sx={{ maxWidth: 640, borderRadius: '6px' }}
			>
				La ING-03 es la hoja de recepción de un DTE y se genera desde su orden de ingreso: abrí la orden y usá
				"Hoja ING-03" en el DTE que querés recibir en la manga.
			</Alert>
		);
	}

	return (
		<Box
			ref={printAreaRef}
			sx={{
				width: pageOrientation === 'landscape' ? '297mm' : '210mm',
				maxWidth: '100%',
				mx: 'auto',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 3
			}}
		>
			{Array.from({ length: sheet.page_count }).map((_, pageIndex) => {
				return (
					<Ing03Page
						key={pageIndex}
						code={template?.code || 'ING-03'}
						title={template?.title || 'Recepción de DTE'}
						order={order}
						sheet={sheet}
						model={model}
						rows={ING03_ROWS_PER_PAGE}
						firstRowNumber={pageIndex * ING03_ROWS_PER_PAGE + 1}
						pageNumber={pageIndex + 1}
						orientation={pageOrientation}
					/>
				);
			})}
		</Box>
	);
};

export default TemplateING03;
