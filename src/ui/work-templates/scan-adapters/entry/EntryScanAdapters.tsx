import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { ScanIng02Workspace } from '../../components/scan/ing02/ScanIng02Workspace';
import { ScanIng03Workspace } from '../../components/scan/ing03/ScanIng03Workspace';
import type { Ing02ScanReading } from '../../components/scan/ing02/ing02ScanToForm';
import type { ScanIssue } from '../../components/scan/issues';
import { ing03PageFromIdentifyResponse, useIng03Pages } from '../../hooks/useIng03Pages';
import { asReadRows, localIssues, simulationPageSvg, simulationPages, usePendingLoad, validationOf } from '../shared';
import type { ScanAdapterProps, ScanTemplateAdapter } from '../types';

const emptyReading = (
	<Box sx={{ p: 2.5 }}>
		<Typography
			variant="body2"
			color="text.secondary"
		>
			Sin lectura de la planilla.
		</Typography>
	</Box>
);

/**
 * ING-02 and ING-03 have no rows to check and no save button here: ING-02 is confirmed in the
 * "Alta de Lote Externo" dialog (it creates an entry order) and ING-03 registers its reception from
 * its own workspace. Both report their problems up, for the header chip.
 */
const entryAdapter = (
	errorMessage: string | null,
	entryIssues: ScanIssue[],
	workspace: ScanTemplateAdapter['workspace']
): ScanTemplateAdapter => {
	const validation = validationOf([], [], 0);

	return {
		validation,
		issues: [...localIssues(validation, errorMessage), ...entryIssues],
		canSave: false,
		saveLabel: '',
		onSave: () => {},
		isBusy: false,
		workspace,
		dialogs: null
	};
};

/** ING-02: the reading of a hand-filled purchase document. */
export function Ing02ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const [reading, setReading] = useState<Ing02ScanReading | null>(null);
	const [entryIssues, setEntryIssues] = useState<ScanIssue[]>([]);

	usePendingLoad(session, code, {
		onReading: (response) =>
			setReading({ context: response.context || {}, rows: response.data?.[0]?.mapped_rows ?? [] }),
		onSimulation: (preset) => setReading({ context: preset.context, rows: preset.rows })
	});

	return children(
		entryAdapter(
			session.errorMessage,
			entryIssues,
			reading ? (
				<Box sx={{ p: 2.5 }}>
					<ScanIng02Workspace
						reading={reading}
						onIssuesChange={setEntryIssues}
					/>
				</Box>
			) : (
				emptyReading
			)
		)
	);
}

/** ING-03: the reception annex of a DTE, one or several pages. */
export function Ing03ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const ing03 = useIng03Pages();
	const [entryIssues, setEntryIssues] = useState<ScanIssue[]>([]);

	usePendingLoad(session, code, {
		onReading: (response, file) =>
			ing03.startWith(ing03PageFromIdentifyResponse(response, file.name, URL.createObjectURL(file))),
		onSimulation: (preset, svgUrl) => {
			const pages = simulationPages(preset);
			pages.forEach((page, index) => {
				const svg = simulationPageSvg(preset, page, index, pages.length, svgUrl);
				ing03.addPage(
					ing03PageFromIdentifyResponse(
						{ context: page.metadata, data: [{ mapped_rows: asReadRows(page.rows) }] },
						page.fileName,
						svg
					)
				);
			});
		}
	});

	return children(
		entryAdapter(
			session.errorMessage,
			entryIssues,
			ing03.pages.length > 0 ? (
				<ScanIng03Workspace
					key={ing03.pages[0]?.key}
					state={ing03}
					onPreviewPage={session.setFilePreviewUrl}
					onIssuesChange={setEntryIssues}
				/>
			) : (
				emptyReading
			)
		)
	);
}
