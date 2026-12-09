import { useMemo, useState } from 'react';
import { ScanPar01Workspace } from '../../components/scan/par01/ScanPar01Workspace';
import { fromCodedErrors } from '../../components/scan/issues';
import { par01PageFromIdentifyResponse, usePar01Pages } from '../../hooks/usePar01Pages';
import { usePar01Submission } from '../../hooks/usePar01Submission';
import { usePar01BirthOrder } from '../../hooks/usePar01BirthOrder';
import {
	asReadRows,
	errorMessageOf,
	localIssues,
	simulationPageSvg,
	simulationPages,
	usePendingLoad,
	validationOf
} from '../shared';
import type { ScanAdapterProps } from '../types';

/** PAR-01: a calving round, one or several pages, supervised in place against its birth order. */
export function Par01ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const par01 = usePar01Pages();
	const submission = usePar01Submission();
	const order = usePar01BirthOrder(par01);
	const [isObtainingOrder, setIsObtainingOrder] = useState(false);

	usePendingLoad(session, code, {
		onReading: (response, file) => {
			par01.startWith(par01PageFromIdentifyResponse(response, file.name, URL.createObjectURL(file)));
		},
		onSimulation: (preset, svgUrl) => {
			const pages = simulationPages(preset);
			pages.forEach((page, index) => {
				const svg = simulationPageSvg(preset, page, index, pages.length, svgUrl);
				const parsed = par01PageFromIdentifyResponse(
					{ context: page.metadata, data: [{ mapped_rows: asReadRows(page.rows) }] },
					page.fileName,
					svg
				);

				if (index === 0) par01.startWith(parsed);
				else par01.addPage(parsed);
			});
		}
	});

	const validation = useMemo(() => {
		const errors: string[] = [];
		const warnings: string[] = [];
		const withMother = par01.rows.filter((r) => r.caravana_madre.trim() !== '');
		const resolved = withMother.filter((r) => r.resultado.trim() !== '');

		if (!order.code) {
			warnings.push(
				'La planilla no trae número de orden de parición: obtené la orden o se creará una al confirmar'
			);
		} else if (order.notFound) {
			errors.push(`La orden ${order.code} no existe: corregí el código o borralo`);
		} else if (order.order && !order.order.is_open) {
			errors.push(
				`La orden ${order.order.code} está ${order.order.status_label.toLowerCase()}: no admite más partos`
			);
		}

		if (resolved.length === 0) errors.push('Ningún vientre tiene resultado marcado');

		const withoutDate = resolved.filter((r) => !r.fecha_nacimiento).length;

		if (withoutDate > 0) errors.push(`${withoutDate} vientre(s) con resultado y sin fecha`);

		if (par01.missingPages.length > 0) warnings.push(`Faltan hojas: ${par01.missingPages.join(', ')}`);

		return validationOf(errors, warnings, resolved.length);
	}, [par01, order]);

	const issues = useMemo(() => {
		const { header, byRowId } = submission.problems;
		return [
			...localIssues(validation, session.errorMessage),
			...fromCodedErrors(
				header,
				byRowId,
				par01.rows.map((r) => ({ id: r.id, tag: r.caravana_madre }))
			)
		];
	}, [validation, session.errorMessage, submission.problems, par01.rows]);

	const save = async () => {
		await session.runSave('PAR-01', 'Error al procesar la planilla PAR-01.', () =>
			submission.submit(par01.metadata, par01.rows, order.order?.id ?? null, par01.weighingIncident)
		);
	};

	// "Obtener orden de parición": the sheet carries no order. The order of its service's calving
	// season (opened if needed) has its code written into the header, so the review continues against it.
	const obtainOrder = async () => {
		setIsObtainingOrder(true);
		session.setErrorMessage(null);

		try {
			const obtained = await submission.obtainOrder(par01.metadata, par01.rows);

			if (obtained) par01.setMetadataField('orden_paricion', obtained.code);
		} catch (err) {
			console.error('Error obtaining PAR-01 birth order:', err);
			session.setErrorMessage(errorMessageOf(err, 'No se pudo generar la orden de parición.'));
		} finally {
			setIsObtainingOrder(false);
		}
	};

	return children({
		validation,
		issues,
		canSave: true,
		saveLabel: session.isSaving ? 'Guardando...' : `Confirmar Partos (${validation.validRowsCount})`,
		onSave: save,
		isBusy: isObtainingOrder,
		workspace: (
			<ScanPar01Workspace
				state={par01}
				order={order}
				problems={submission.problems}
				onPreviewPage={session.setFilePreviewUrl}
				onObtainOrder={obtainOrder}
				isObtainingOrder={isObtainingOrder}
				isSaving={session.isSaving}
			/>
		),
		dialogs: null
	});
}
