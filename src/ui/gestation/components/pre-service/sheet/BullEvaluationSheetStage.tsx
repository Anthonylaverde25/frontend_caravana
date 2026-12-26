import { Alert, Box, CircularProgress, Stack } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import ViewLayout from 'src/components/ViewLayout';
import type { EvaluationSheetHeader, EvaluationSheetRow } from '@/core/veterinary/domain/entities/EvaluationSheet';
import {
	canCloseSheet,
	rowsWithUntaggedTube,
	standingGrantOf,
	tubesOf
} from '@/core/veterinary/domain/rules/evaluationSheet';
import { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import { useVeterinarians, useVeterinaryPortalTokens } from '@/features/gestation/hooks/useVeterinaryProtocols';
import { PortalAccessIssuedBanner } from '../../veterinary-portal/access/PortalAccessIssuedBanner';
import { BullEvaluationSheetTable } from './BullEvaluationSheetTable';
import { SheetActionsBar } from './SheetActionsBar';
import { SheetCloseDialog } from './SheetCloseDialog';
import { SheetEmptyState } from './SheetEmptyState';
import { SheetProfessionalHeader } from './SheetProfessionalHeader';
import { SheetSummaryBar } from './SheetSummaryBar';
import { useCloseEvaluationSheet } from './useCloseEvaluationSheet';
import { useEvaluationSheetRows } from './useEvaluationSheetRows';

const LAYOUT = {
	title: 'Planilla de Evaluación Andrológica en Manga',
	subtitle:
		'Biometría, condición corporal y muestreo biológico. Al cerrarla se emite un acta de extracción a nombre del profesional actuante.'
};

interface Props {
	/** Caravans chosen in the triage listing. The sheet works on these and only these. */
	selectedIds: number[];
	/** Back to the listing, clearing the stage from the URL. */
	onExit: () => void;
}

/**
 * Stage 2 of pre-service: the chute sheet.
 *
 * It is deliberately NOT a standalone page. The sheet emits an act with legal weight, so the set
 * of animals it covers must always be an explicit, deliberate choice — never a default. Reaching
 * it without a selection shows an empty state, not the whole troop.
 */
export function BullEvaluationSheetStage({ selectedIds, onExit }: Props) {
	const navigate = useNavigate();
	const { enqueueSnackbar } = useSnackbar();
	const { data: bulls = [], isLoading } = usePreServiceBulls();
	const { data: veterinarians = [] } = useVeterinarians();
	const { data: grants = [] } = useVeterinaryPortalTokens(true);
	const { rows, changeRow, removeRow, changeAll } = useEvaluationSheetRows(bulls, selectedIds);
	const [header, setHeader] = useState<EvaluationSheetHeader>({
		veterinarian_id: '',
		evaluation_date: new Date().toISOString().split('T')[0],
		sample_round: 1
	});

	const veterinarian = veterinarians.find(({ id }) => id === header.veterinarian_id);
	const standingGrant = useMemo(
		() => standingGrantOf(grants, header.veterinarian_id),
		[grants, header.veterinarian_id]
	);
	const closing = useCloseEvaluationSheet(veterinarian?.name, onExit);

	const changeHeader = useCallback(
		(field: keyof EvaluationSheetHeader, value: string | number) =>
			setHeader((prev) => ({ ...prev, [field]: value })),
		[]
	);

	const applyToAll = (field: keyof EvaluationSheetRow, value: unknown) => {
		changeAll(field, value);
		enqueueSnackbar(`Valor aplicado a los ${rows.length} toros de la planilla.`, { variant: 'info' });
	};

	if (isLoading) {
		return (
			<ViewLayout {...LAYOUT}>
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
					<CircularProgress />
				</Box>
			</ViewLayout>
		);
	}

	// No selection: the sheet refuses to invent one.
	if (selectedIds.length === 0) {
		return (
			<ViewLayout {...LAYOUT}>
				<SheetEmptyState onGoToListing={onExit} />
			</ViewLayout>
		);
	}

	const tubesCount = tubesOf(rows);
	const untagged = rowsWithUntaggedTube(rows).length;

	return (
		<ViewLayout
			{...LAYOUT}
			actions={
				<SheetActionsBar
					rowsCount={rows.length}
					canClose={canCloseSheet(rows, header)}
					isSaving={closing.isSaving}
					onPrintTemplate={() => navigate('/work-templates/TOR-01')}
					onChangeSelection={onExit}
					onClose={closing.open}
				/>
			}
		>
			<Stack spacing={2.5}>
				{closing.issuedAccess && (
					<PortalAccessIssuedBanner
						issued={closing.issuedAccess}
						onCopy={closing.copyLink}
						onDismiss={closing.dismissLink}
					/>
				)}

				<SheetProfessionalHeader
					values={header}
					onChange={changeHeader}
					disabled={closing.isSaving}
				/>

				{untagged > 0 && (
					<Alert
						severity="error"
						sx={{ borderRadius: '8px' }}
					>
						{untagged} {untagged === 1 ? 'fila tiene' : 'filas tienen'} un tubo marcado sin número. Sin
						rótulo la muestra no puede vincularse al animal cuando vuelva del laboratorio.
					</Alert>
				)}

				<SheetSummaryBar
					rows={rows}
					tubesCount={tubesCount}
				/>

				<BullEvaluationSheetTable
					rows={rows}
					onChangeRow={changeRow}
					onRemoveRow={removeRow}
					onApplyBatchValue={applyToAll}
				/>
			</Stack>

			<SheetCloseDialog
				open={closing.isOpen}
				onClose={closing.close}
				onConfirm={(values) => closing.issue({ rows, header, closing: values, standingGrant })}
				isSaving={closing.isSaving}
				bullsCount={rows.length}
				tubesCount={tubesCount}
				veterinarianName={veterinarian?.name}
				// ADR-23: no portal account means no inbox, so the act can only travel as a link.
				hasPortalAccount={Boolean(veterinarian?.user_id)}
				professionalEmail={veterinarian?.email}
				standingGrantExpiresAt={standingGrant?.expires_at ?? null}
			/>
		</ViewLayout>
	);
}

export default BullEvaluationSheetStage;
