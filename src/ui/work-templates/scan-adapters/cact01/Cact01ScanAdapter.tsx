import { useEffect, useMemo, useState } from 'react';
import { checkCact01 } from '@/core/work-templates/domain/rules/cact01Sheet';
import { Cact01RepairDialog, ScanCact01Workspace, type Cact01Row } from '../../components/scan';
import ScanCact01OrderBand from '../../components/scan/cact01/ScanCact01OrderBand';
import { fromCodedErrors } from '../../components/scan/issues';
import { normalizeDestinationKey, pageFromIdentifyResponse, useCact01Pages } from '../../hooks/useCact01Pages';
import { useCact01Destinations } from '../../hooks/useCact01Destinations';
import { useCact01Submission } from '../../hooks/useCact01Submission';
import { useCact01ScanOptions } from '../../hooks/useCact01ScanOptions';
import { useCact01SourceBatch } from '../../hooks/useCact01SourceBatch';
import { useCact01TransferOrder } from '../../hooks/useCact01TransferOrder';
import { errorMessageOf, localIssues, pendingRepairErrors, usePendingLoad } from '../shared';
import type { ScanAdapterProps } from '../types';
import { loadCact01Simulation } from './cact01Load';

/** CACT-01: animals that change activity, against a transfer order. Saved all or nothing. */
export function Cact01ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const cact01 = useCact01Pages();
	const submission = useCact01Submission();
	const options = useCact01ScanOptions();
	const { sistema_manejo, actividad_destino, actividad_destino_id } = cact01.metadata;
	const destinations = useCact01Destinations(
		cact01.rows,
		options.batches,
		sistema_manejo === 'CORRAL' ? true : sistema_manejo === 'PASTURA' ? false : null,
		// One destination activity for the whole sheet: it is what every destination name is
		// resolved against, instead of against every batch of the company.
		actividad_destino_id
	);
	// The sheet names its source batch at the top, and its animals say where they are today;
	// proposing it from both is what stops the validation from asking for something the sheet
	// already answered, even when the handwritten name was misread.
	const source = useCact01SourceBatch(cact01, options.sourceBatchOptions);
	const order = useCact01TransferOrder(cact01, destinations, true);
	const [isRepairOpen, setIsRepairOpen] = useState(false);

	usePendingLoad(session, code, {
		onReading: (response, file) => {
			cact01.startWith(pageFromIdentifyResponse(response, file.name, URL.createObjectURL(file)));
		},
		onSimulation: (preset, svgUrl) => loadCact01Simulation(cact01, preset, svgUrl)
	});

	// The destination activity written on the paper is PROPOSED against the catalogue, never
	// trusted as an identifier. It saves the operator from re-choosing what the sheet already
	// says, and leaves the field empty — and therefore blocking — when the name matches
	// nothing, which is the only honest outcome for an unreadable stage.
	useEffect(() => {
		if (actividad_destino_id != null) return;

		const written = normalizeDestinationKey(actividad_destino);

		if (written === '') return;

		const match = options.activities.find((activity) => normalizeDestinationKey(activity.name) === written);

		if (match) cact01.setMetadataField('actividad_destino_id', match.id);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [actividad_destino, actividad_destino_id, options.activities]);

	const validation = useMemo(() => checkCact01(cact01, destinations.blockingIssues), [cact01, destinations]);

	const issues = useMemo(() => {
		const { header, byRow } = pendingRepairErrors(submission.repair);
		return [
			...localIssues(validation, session.errorMessage),
			...fromCodedErrors(
				header,
				byRow,
				cact01.rows.map((r) => ({ id: r.id, tag: r.caravana }))
			)
		];
	}, [validation, session.errorMessage, submission.repair, cact01.rows]);

	const handleRowChange = (id: string, field: keyof Cact01Row, value: string) => {
		if (submission.repair) submission.markRowEdited(id);

		cact01.updateRow(id, field, value);
	};

	const save = async () => {
		const status = await session.runSave('CACT-01', 'Error al procesar la planilla CACT-01.', () =>
			submission.submit(
				cact01.metadata,
				cact01.sourceBatchId,
				destinations.destinations,
				cact01.rows,
				order.transferOrderId
			)
		);

		// All or nothing: a blocked load waits on the intermediate repair screen.
		if (status === 'saved') setIsRepairOpen(false);

		if (status === 'blocked') setIsRepairOpen(true);
	};

	// "Obtener orden de transferencia": the code on paper found no order. One is generated from
	// the sheet and its real code written into the header, so the review continues against it
	// and "Confirmar Movimiento" executes it like any printed order.
	const obtainOrder = async () => {
		session.setIsSaving(true);
		session.setErrorMessage(null);

		try {
			const obtained = await submission.obtainOrder(
				cact01.metadata,
				cact01.sourceBatchId,
				destinations.destinations,
				cact01.rows
			);

			if (obtained) {
				setIsRepairOpen(false);
				cact01.setMetadataField('orden_transferencia', obtained.code);
			} else {
				setIsRepairOpen(true);
			}
		} catch (err) {
			console.error('Error obtaining CACT-01 transfer order:', err);
			session.setErrorMessage(errorMessageOf(err, 'No se pudo generar la orden de transferencia.'));
		} finally {
			session.setIsSaving(false);
		}
	};

	const { validRowsCount } = validation;
	const sharedProps = {
		state: cact01,
		destinationsState: destinations,
		batches: options.batches,
		activities: options.activities,
		batchTypes: options.batchTypes,
		destinationActivityId: actividad_destino_id,
		sourceBatchOptions: options.sourceBatchOptions,
		sourceResolution: source,
		onRowChange: handleRowChange,
		isSaving: session.isSaving
	};

	return children({
		validation,
		issues,
		canSave: true,
		saveLabel: session.isSaving
			? 'Guardando...'
			: order.isNotFound
				? `Obtener orden de transferencia (${validRowsCount})`
				: `Confirmar Movimiento (${validRowsCount})`,
		onSave: order.isNotFound ? obtainOrder : save,
		isBusy: false,
		workspace: (
			<ScanCact01Workspace
				{...sharedProps}
				repair={submission.repair}
				isRepairOpen={isRepairOpen}
				onOpenRepair={() => setIsRepairOpen(true)}
				orderBand={
					<ScanCact01OrderBand
						state={order}
						sourceBatchId={cact01.sourceBatchId}
					/>
				}
				onPreviewPage={session.setFilePreviewUrl}
			/>
		),
		dialogs: (
			<Cact01RepairDialog
				{...sharedProps}
				open={isRepairOpen}
				repair={submission.repair}
				issues={issues}
				onRetry={save}
				onBack={() => setIsRepairOpen(false)}
			/>
		)
	});
}
