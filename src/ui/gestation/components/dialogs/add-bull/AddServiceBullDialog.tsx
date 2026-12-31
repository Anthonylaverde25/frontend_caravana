import { useState } from 'react';
import { Alert, Autocomplete, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { todayLocal } from '@/core/service-orders/domain/rules/orderSheetDates';
import { useAddServiceBulls, useAddServiceBullsReview } from '@/features/gestation/hooks/useAddServiceBulls';
import { useFreeFitBulls } from '@/features/gestation/hooks/useFreeFitBulls';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { usePlaceDecisions } from '@/ui/gestation/components/service-place/usePlaceDecisions';
import { missingAnswersNotice } from '@/core/service-orders/domain/rules/missingAnswers';
import OutcomeBox from '@/ui/gestation/components/service-verification/OutcomeBox';
import VerificationQuestions from '@/ui/gestation/components/service-verification/VerificationQuestions';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';

interface AddServiceBullDialogProps {
	order: ServiceOrder;
	/** Mounted only while open: it starts empty every time. */
	onClose: () => void;
}

const fieldSx = { bgcolor: 'action.hover' };

/**
 * A bull that enters a running service, also the replacement of one that left before. A batch that
 * came to the paddock while there were no bulls meets them now, so it is asked about here.
 */
export default function AddServiceBullDialog({ order, onClose }: AddServiceBullDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const options = useFreeFitBulls(true);
	const [maleIds, setMaleIds] = useState<number[]>([]);
	const [date, setDate] = useState(todayLocal());
	const [error, setError] = useState<string | null>(null);
	const decisions = usePlaceDecisions();
	const add = useAddServiceBulls();
	const review = useAddServiceBullsReview(
		order.id,
		{ male_caravan_ids: maleIds, date, place_decisions: decisions.forReview },
		true
	);
	// With no bull chosen the last reading is about another choice.
	const current = maleIds.length > 0 ? review.data : undefined;
	const reading = current?.place_review ?? null;
	const refused = review.isError ? review.error.reason : null;

	const change = (apply: () => void) => {
		apply();
		setError(null);
		decisions.reset();
	};

	/** The first thing still missing, checked on the click; null when it can go. */
	const missing = (): string | null => {
		if (maleIds.length === 0) return 'Elegí el toro que entra.';

		if (!date) return 'Indicá el día en que entra.';

		if (refused) return refused;

		if (!current || review.isFetching) return 'Esperá a que termine la revisión.';

		if (current.skipped.length > 0) return current.skipped[0].reason;

		const open: Record<string, string> = reading?.missing ?? {};
		decisions.setErrors(open);
		return missingAnswersNotice(open);
	};

	const submit = () => {
		const problem = missing();

		if (problem) {
			enqueueSnackbar(problem, { variant: 'warning' });
			return;
		}

		add.mutate(
			{
				orderId: order.id,
				entry: { male_caravan_ids: maleIds, date, place_decisions: decisions.payload(reading?.groups ?? []) }
			},
			{
				onSuccess: onClose,
				onError: (rejected) => {
					decisions.takeServerErrors(rejected.fieldErrors);
					setError(rejected.reason ?? 'No se pudo agregar el toro.');
				}
			}
		);
	};

	return (
		<CatalogDialogFrame
			open
			title={`Agregar toro a ${order.code}`}
			onClose={onClose}
			onSubmit={submit}
			submitLabel="Agregar"
			pending={add.isPending}
			error={error}
		>
			<Stack spacing={2}>
				<Autocomplete
					multiple
					options={options}
					value={options.filter((bull) => maleIds.includes(bull.id))}
					getOptionLabel={(bull) => bull.tag}
					isOptionEqualToValue={(a, b) => a.id === b.id}
					onChange={(_, value) => change(() => setMaleIds(value.map((bull) => bull.id)))}
					noOptionsText="No hay toros aptos libres"
					renderInput={(params) => (
						<TextField
							{...params}
							variant="filled"
							label="Toros que entran"
							sx={fieldSx}
						/>
					)}
				/>
				<TextField
					fullWidth
					type="date"
					variant="filled"
					label="Día en que entran"
					value={date}
					onChange={(e) => change(() => setDate(e.target.value))}
					InputLabelProps={{ shrink: true }}
					inputProps={{ max: todayLocal() }}
					sx={fieldSx}
				/>
				{[...(refused ? [refused] : []), ...(current?.skipped ?? []).map((bull) => bull.reason)].map((line) => (
					<Alert
						key={line}
						severity="warning"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{line}
					</Alert>
				))}
				<VerificationQuestions
					reading={reading}
					placePaddockId={null}
					decisions={decisions}
					disabled={add.isPending}
				/>
				<OutcomeBox
					lines={reading?.outcome ?? []}
					stale={review.isFetching}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
