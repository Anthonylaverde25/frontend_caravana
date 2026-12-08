import { Link, MenuItem, TableCell, TextField, Typography } from '@mui/material';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { CreditEffect } from '@/core/fiscal/domain/entities/FiscalDocument';
import { CreditHint } from '@/core/fiscal/domain/entities/ProviderRecognition';

interface CreditEffectCellProps {
	value: CreditEffect | null;
	/** Only a stocked item carries an effect; otherwise the cell stays grey. */
	applies: boolean;
	/** What the paper's words suggest (delivery J), when the row was read. */
	hint: CreditHint | null;
	error?: string;
	onChange: (value: CreditEffect) => void;
}

const LABEL: Record<CreditEffect, string> = {
	RETURN: 'Devuelve mercadería',
	PRICE: 'Sólo precio'
};

const HINT_TEXT: Record<CreditEffect, string> = {
	RETURN: 'el papel habla de devolución',
	PRICE: 'el papel habla de bonificación o precio'
};

/**
 * "Efecto" of a credit note row (delivery J, H2): whether the goods went back to the provider or only
 * the price changed. Never assumed: the paper's words only suggest it. A prompt-payment discount is
 * financial: it goes as the concept "Descuento por pronto pago", never on a stocked item.
 */
export default function CreditEffectCell({ value, applies, hint, error, onChange }: CreditEffectCellProps) {
	const { cellSx, inputSx, errorRing } = useGridCellStyles();
	const suggested = hint === 'RETURN' || hint === 'PRICE' ? hint : null;
	let caption: { text: string; warn: boolean; use?: CreditEffect } | null = null;

	if (applies && hint === 'FINANCIAL') {
		caption = { text: 'Leído por IA: descuento financiero; va como «Descuento por pronto pago».', warn: true };
	} else if (applies && suggested && value === suggested) {
		caption = { text: 'Leído por IA', warn: false };
	} else if (applies && suggested) {
		caption = { text: `Leído por IA: ${HINT_TEXT[suggested]}`, warn: true, use: suggested };
	}

	return (
		<TableCell
			sx={{ ...cellSx, width: 170, bgcolor: applies ? undefined : 'action.hover', ...(error ? errorRing : {}) }}
		>
			<TextField
				select
				fullWidth
				size="small"
				value={applies && value ? value : ''}
				disabled={!applies}
				onChange={(e) => onChange(e.target.value as CreditEffect)}
				sx={inputSx}
				SelectProps={{
					displayEmpty: true,
					renderValue: (v) => (v ? LABEL[v as CreditEffect] : applies ? 'Elegir…' : '—')
				}}
			>
				{(Object.keys(LABEL) as CreditEffect[]).map((effect) => (
					<MenuItem
						key={effect}
						value={effect}
						sx={{ fontSize: '0.85rem' }}
					>
						{LABEL[effect]}
					</MenuItem>
				))}
			</TextField>
			{caption && (
				<Typography
					title={caption.text}
					sx={{
						px: 1.5,
						pb: 0.5,
						fontSize: '0.66rem',
						lineHeight: 1.3,
						color: caption.warn ? 'warning.dark' : 'text.secondary'
					}}
				>
					{caption.text}
					{caption.use && (
						<>
							{' · '}
							<Link
								component="button"
								type="button"
								underline="hover"
								sx={{ fontSize: 'inherit', fontWeight: 600, verticalAlign: 'baseline' }}
								onClick={() => onChange(caption.use as CreditEffect)}
							>
								Usar
							</Link>
						</>
					)}
				</Typography>
			)}
		</TableCell>
	);
}
