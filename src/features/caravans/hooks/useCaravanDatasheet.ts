import { useCallback, useState } from 'react';
import { useSnackbar } from 'notistack';
import type { AxiosError } from 'axios';
import type { DatasheetExportFormat } from '@/core/caravans/domain/entities/CaravanDatasheet';
import { ApiCaravanRepository } from '@/core/caravans/infrastructure/repositories/ApiCaravanRepository';
import { downloadCaravanDatasheetCsv } from 'src/components/caravan/detail-drawer/export/caravanDatasheetCsv';
import {
	downloadCaravanDatasheetPdf,
	printCaravanDatasheetPdf
} from 'src/components/caravan/detail-drawer/export/caravanDatasheetPdf';

const caravanRepository = new ApiCaravanRepository();

const SUCCESS_MESSAGES: Record<DatasheetExportFormat, string> = {
	pdf: 'Ficha técnica descargada en PDF.',
	csv: 'Ficha técnica exportada en CSV.',
	print: 'Ficha técnica preparada para imprimir.'
};

/**
 * On-demand export/print hook for the animal technical datasheet.
 */
export function useCaravanDatasheet() {
	const { enqueueSnackbar } = useSnackbar();
	const [exportingFormat, setExportingFormat] = useState<DatasheetExportFormat | null>(null);

	const exportDatasheet = useCallback(
		async (caravanId: number | string, format: DatasheetExportFormat) => {
			if (exportingFormat !== null) return;

			setExportingFormat(format);
			try {
				const datasheet = await caravanRepository.getDatasheet(caravanId);

				if (format === 'pdf') {
					downloadCaravanDatasheetPdf(datasheet);
				} else if (format === 'csv') {
					downloadCaravanDatasheetCsv(datasheet);
				} else {
					printCaravanDatasheetPdf(datasheet);
				}

				enqueueSnackbar(SUCCESS_MESSAGES[format], { variant: 'success' });
			} catch (error) {
				const axiosErr = error as AxiosError<{ message?: string }>;
				const message = axiosErr?.response?.data?.message || 'No se pudo generar la ficha técnica del animal.';
				enqueueSnackbar(message, { variant: 'error' });
			} finally {
				setExportingFormat(null);
			}
		},
		[enqueueSnackbar, exportingFormat]
	);

	return {
		exportDatasheet,
		isExporting: exportingFormat !== null,
		exportingFormat
	};
}
