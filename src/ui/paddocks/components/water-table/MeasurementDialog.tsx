import { type ReactNode, useState } from 'react';
import { InputAdornment, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import WaterDateField from '../waterlogging/WaterDateField';

export interface MeasurementValues {
	day: string;
	/** As typed: "2,35". */
	value: string;
	notes: string | null;
}

/** What tells one measure from another: its words, and the names the API gives its fields. */
export interface MeasurementField {
	/** Name in the API, where its refusals point at. */
	name: string;
	label: string;
	missing: string;
}

interface MeasurementDialogProps {
	title: string;
	day: MeasurementField;
	value: MeasurementField & { unit: string; hint: string };
	/** The one being corrected, as the API gives it ("2.35"); null for a new one. */
	initial: MeasurementValues | null;
	/** What helps to read the value, under the fields. */
	help?: ReactNode;
	savedMessage: string;
	failedMessage: string;
	pending: boolean;
	onSave: (values: MeasurementValues) => Promise<unknown>;
	onClose: () => void;
}

/** Records or corrects one measure of the water table: the day, its value and, if any, what was seen. */
export default function MeasurementDialog(props: MeasurementDialogProps) {
	const { title, day, value, initial, help, savedMessage, failedMessage, pending, onSave, onClose } = props;
	const { enqueueSnackbar } = useSnackbar();
	const [date, setDate] = useState(initial?.day ?? todayIso());
	const [amount, setAmount] = useState(initial ? String(Number(initial.value)).replace('.', ',') : '');
	const [notes, setNotes] = useState(initial?.notes ?? '');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	/** Any change may settle what the last attempt refused. */
	const editing = (change: (next: string) => void) => (next: string) => {
		setErrors({});
		setDomain(null);
		change(next);
	};

	const submit = async () => {
		const missing: Record<string, string> = {};

		if (!date) missing[day.name] = day.missing;

		if (!amount.trim()) missing[value.name] = value.missing;

		setErrors(missing);
		setDomain(null);

		if (Object.keys(missing).length > 0) return;

		try {
			await onSave({ day: date, value: amount.trim(), notes: notes.trim() || null });
			enqueueSnackbar(savedMessage, { variant: 'success' });
			onClose();
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, failedMessage);
			setErrors(fields);
			setDomain(message);
		}
	};

	return (
		<CatalogDialogFrame
			open
			title={title}
			onClose={onClose}
			onSubmit={submit}
			submitLabel="Guardar"
			pending={pending}
			error={domain}
		>
			<Stack spacing={2.5}>
				<WaterDateField
					label={day.label}
					value={date}
					onChange={editing(setDate)}
					error={errors[day.name]}
				/>
				<TextField
					label={value.label}
					variant="filled"
					fullWidth
					value={amount}
					onChange={(event) => editing(setAmount)(event.target.value)}
					error={!!errors[value.name]}
					helperText={errors[value.name] ?? value.hint}
					slotProps={{
						htmlInput: { inputMode: 'decimal' },
						input: {
							sx: { bgcolor: 'action.hover' },
							endAdornment: <InputAdornment position="end">{value.unit}</InputAdornment>
						}
					}}
				/>
				{help}
				<TextField
					label="Observaciones (opcional)"
					variant="filled"
					fullWidth
					multiline
					minRows={2}
					value={notes}
					onChange={(event) => editing(setNotes)(event.target.value)}
					error={!!errors.notes}
					helperText={errors.notes}
					slotProps={{ input: { sx: { bgcolor: 'action.hover' } } }}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
