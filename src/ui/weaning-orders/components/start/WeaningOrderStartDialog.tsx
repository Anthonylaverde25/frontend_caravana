import React, { forwardRef } from 'react';
import { Alert, Box, Dialog, Slide, Stack } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import type { WeaningFormMode, WeaningOrderStart } from '../../hooks/useWeaningOrderForm';
import WeaningDestinationSection from './WeaningDestinationSection';
import WeaningHowSection from './WeaningHowSection';
import WeaningWhenWhoSection from './WeaningWhenWhoSection';
import WeaningCalvesPanel from './WeaningCalvesPanel';
import WeaningOrderConfirmDialog from '../confirm/WeaningOrderConfirmDialog';
import { todayIso, useWeaningStartForm } from './useWeaningStartForm';

/** The slide-up of the Material UI full-screen dialog. */
const SlideUp = forwardRef(function SlideUp(
	props: TransitionProps & { children: React.ReactElement },
	ref: React.Ref<unknown>
) {
	return (
		<Slide
			direction="up"
			ref={ref}
			{...props}
		/>
	);
});

interface WeaningOrderStartDialogProps {
	open: boolean;
	mode: WeaningFormMode;
	/** What was already declared: calves chosen in Partos, or the order coming back from its confirmation. */
	initial?: WeaningOrderStart | null;
	onClose: () => void;
	/** After the slide-down, when the page may leave the route. */
	onExited?: () => void;
}

/**
 * "Nueva orden de destete" / "Registrar destete" (`/weaning-orders/new`, `/weaning-orders/register`):
 * thin orchestrator over destination, weaning-how, when/who staff responsibility, and calf selection.
 */
export const WeaningOrderStartDialog: React.FC<WeaningOrderStartDialogProps> = ({
	open,
	mode,
	initial,
	onClose,
	onExited
}) => {
	const state = useWeaningStartForm(open, mode, initial);
	const { source } = state;

	return (
		<Dialog
			fullScreen
			open={open}
			onClose={onClose}
			TransitionComponent={SlideUp}
			TransitionProps={{ onExited }}
			PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.default' } }}
		>
			<FullScreenEntryBar
				title={
					source
						? `Registrar destetadas · ${source.code}`
						: mode === 'register'
							? 'Registrar destete'
							: initial?.orderId
								? `Editar borrador ${initial.orderCode ?? ''}`.trim()
								: 'Nueva orden de destete'
				}
				subtitle={
					source
						? 'Las crías de la orden que se destetaron y su peso. Viene lo planificado: cambialo si fue distinto.'
						: mode === 'register'
							? 'Qué crías se destetaron, a dónde fueron, cómo, cuándo y su peso. La orden queda registrada ya ejecutada.'
							: 'Qué crías, a dónde van, cómo y cuándo se destetan. Después se confirma la orden.'
				}
				primaryLabel={`Continuar con ${state.calfIds.length} cría(s)`}
				primaryIcon="heroicons-outline:arrow-right"
				busy={false}
				onClose={onClose}
				onPrimary={state.proceed}
			/>

			<Box
				sx={{
					flex: 1,
					minHeight: 0,
					overflow: 'auto',
					p: { xs: 2, md: 3 },
					display: 'grid',
					gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '420px minmax(0, 1fr)' },
					gap: 2.5,
					alignItems: 'start'
				}}
			>
				<Stack spacing={2.5}>
					{state.deviations.length > 0 && (
						<Alert
							severity="warning"
							sx={{ borderRadius: '6px', fontSize: 'support', py: 0.5 }}
						>
							Difiere de lo planificado en {source?.code}: {state.deviations.join(' y ')}. Vale lo que
							declares acá; queda registrado en la orden.
						</Alert>
					)}

					<WeaningDestinationSection
						mode={mode}
						destinationMode={state.destinationMode}
						onDestinationModeChange={state.setDestinationMode}
						lotsAtChute={state.lotsAtChute}
						onLotsAtChuteChange={state.setLotsAtChute}
						weaningBatches={state.weaningBatches}
						isLoadingBatches={state.isLoadingBatches}
						batchIds={state.batchIds}
						onBatchIdsChange={state.setBatchIds}
						pendingNew={state.pendingNew}
						onRemovePendingNew={state.removePendingNew}
						fitOf={state.fitOf}
					/>

					<WeaningHowSection
						mode={mode}
						weaningType={state.header.weaningType}
						onWeaningType={(type) => state.setField('weaningType', type)}
						categoryMode={state.categoryMode}
						onCategoryMode={state.setCategoryMode}
					/>

					<WeaningWhenWhoSection
						mode={mode}
						hasSourceOrder={Boolean(source)}
						maxDate={todayIso()}
						header={state.header}
						onField={state.setField}
					/>

					{state.problems.length > 0 ? (
						<Alert
							severity="info"
							sx={{ borderRadius: '6px' }}
						>
							{state.problems.join(' ')}
						</Alert>
					) : (
						<Alert
							severity="success"
							sx={{ borderRadius: '6px' }}
						>
							Listo para continuar con {state.calfIds.length} cría(s) seleccionada(s).
						</Alert>
					)}
				</Stack>

				<WeaningCalvesPanel
					mode={mode}
					isLoading={state.isLoading}
					births={state.births}
					calfIds={state.calfIds}
					onCalfIdsChange={state.setCalfIds}
					focusIds={initial?.calfIds}
					heldBy={source?.code ?? null}
					perCalf={state.perCalf}
					choices={state.choices}
					emptyLabel={state.emptyLabel}
					pickedCalves={state.pickedCalves}
					calfDestinations={state.calfDestinations}
					calfMeasures={state.calfMeasures}
					calfCategories={state.calfCategories}
					rowProblems={state.rowProblems}
					refusalOf={state.refusalOf}
					onAssignCalves={state.assignCalves}
					weighingIncident={state.weighingIncident}
					onWeighingIncidentChange={state.setWeighingIncident}
				/>
			</Box>

			<WeaningOrderConfirmDialog
				mode={mode}
				start={state.confirming}
				deviations={state.deviations}
				onClose={() => state.setConfirming(null)}
				onRowProblems={(byTag) => state.rowProblems.mark(byTag, state.pickedCalves)}
			/>
		</Dialog>
	);
};

export default WeaningOrderStartDialog;
