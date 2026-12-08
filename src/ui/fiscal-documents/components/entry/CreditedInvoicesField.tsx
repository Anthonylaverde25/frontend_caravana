import { Box, ButtonBase, Checkbox, ListItemText, MenuItem, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { filledInputProps } from '@/ui/weaning-orders/components/form/formStyles';
import { FiscalDocument } from '@/core/fiscal/domain/entities/FiscalDocument';
import { ReadCredits } from '@/core/fiscal/domain/entities/ProviderRecognition';

interface CreditedInvoicesFieldProps {
	value: number[];
	onChange: (ids: number[]) => void;
	/** The provider's registered invoices. */
	invoices: FiscalDocument[];
	disabled: boolean;
	error?: string;
	/** What the paper prints as credited, when it was read (delivery J). */
	read: ReadCredits | null;
}

const ddmmyyyy = (iso: string): string => iso.split('-').reverse().join('/');

const sameSet = (a: number[], b: number[]): boolean => a.length === b.length && a.every((id) => b.includes(id));

/**
 * "Facturas que acredita" of a credit note (delivery J): one, several or none (RG 4540/2019 art. 3).
 * When the paper was read, says what it prints: each invoice found or not registered, or the period
 * with the provider's invoices within it, to associate with one click. A selection that differs
 * from the period is shown, never corrected (AGENTS.md §5.D).
 */
export default function CreditedInvoicesField({
	value,
	onChange,
	invoices,
	disabled,
	error,
	read
}: CreditedInvoicesFieldProps) {
	const labelOf = (id: number): string => {
		const invoice = invoices.find((d) => d.id === id);
		return invoice ? invoice.formattedNumber : `#${id}`;
	};

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
			<TextField
				select
				label="Facturas que acredita"
				variant="filled"
				fullWidth
				value={value}
				InputProps={filledInputProps}
				disabled={disabled}
				error={!!error}
				helperText={error}
				SelectProps={{
					multiple: true,
					displayEmpty: true,
					renderValue: (selected) => {
						const ids = selected as number[];
						return ids.length === 0 ? 'Ninguna en particular' : ids.map(labelOf).join(', ');
					}
				}}
				InputLabelProps={{ shrink: true }}
				onChange={(e) => onChange((e.target.value as unknown as number[]).map(Number))}
			>
				{invoices.map((d) => (
					<MenuItem
						key={d.id}
						value={d.id}
						dense
					>
						<Checkbox
							size="small"
							checked={value.includes(d.id)}
							sx={{ p: 0.5, mr: 1 }}
						/>
						<ListItemText
							primary={d.label}
							secondary={ddmmyyyy(d.issuedAt)}
						/>
					</MenuItem>
				))}
			</TextField>
			{read && (
				<CreditsReadHint
					read={read}
					value={value}
					onChange={onChange}
				/>
			)}
		</Box>
	);
}

function CreditsReadHint({
	read,
	value,
	onChange
}: {
	read: ReadCredits;
	value: number[];
	onChange: (ids: number[]) => void;
}) {
	const lines: { text: string; warn: boolean }[] = [];

	read.printed.forEach((p) =>
		lines.push(
			p.invoice
				? { text: `Leído por IA: acredita la ${p.invoice.label}`, warn: !value.includes(p.invoice.id) }
				: { text: `El papel acredita la ${p.label}: no está registrada.`, warn: true }
		)
	);

	const periodIds = read.inPeriod.map((i) => i.id);

	if (read.period) {
		const range = `${ddmmyyyy(read.period.from)} – ${ddmmyyyy(read.period.to)}`;
		lines.push({
			text:
				periodIds.length === 0
					? `El papel dice período ${range}: no hay facturas de este proveedor registradas en ese período.`
					: `El papel dice período ${range}: ${periodIds.length} factura(s) de este proveedor en ese período.`,
			warn: periodIds.length === 0
		});

		// What differs from the paper's period, said as it is: left out of it, or chosen outside it.
		if (value.length > 0) {
			const left = periodIds.filter((id) => !value.includes(id)).length;
			const outside = value.filter((id) => !periodIds.includes(id)).length;

			if (left > 0) lines.push({ text: `Quedan ${left} factura(s) del período sin asociar.`, warn: true });

			if (outside > 0)
				lines.push({ text: `${outside} de las elegidas no son del período que dice el papel.`, warn: true });
		}
	}

	const canAssociate = read.period !== null && periodIds.length > 0 && !sameSet(value, periodIds);

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
			{lines.map((line) => (
				<Box
					key={line.text}
					sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}
				>
					<FuseSvgIcon
						size={14}
						sx={{ color: line.warn ? 'warning.dark' : 'success.main', mt: '1px' }}
					>
						{line.warn ? 'heroicons-outline:exclamation-triangle' : 'heroicons-outline:check-circle'}
					</FuseSvgIcon>
					<Typography sx={{ fontSize: '0.72rem', color: line.warn ? 'warning.dark' : 'text.secondary' }}>
						{line.text}
					</Typography>
				</Box>
			))}
			{canAssociate && (
				<ButtonBase
					onClick={() => onChange(periodIds)}
					sx={{
						alignSelf: 'flex-start',
						px: 0.75,
						py: 0.25,
						borderRadius: '6px',
						border: 1,
						borderColor: 'divider',
						bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
						fontSize: '0.72rem',
						fontWeight: 600,
						color: 'primary.main'
					}}
				>
					Asociar las {periodIds.length} del período
				</ButtonBase>
			)}
		</Box>
	);
}
