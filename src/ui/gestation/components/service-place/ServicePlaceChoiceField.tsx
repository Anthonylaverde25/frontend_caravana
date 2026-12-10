import { Box, FormControlLabel, Radio, RadioGroup, Typography } from '@mui/material';
import PaddockSelect from '@/ui/paddocks/components/shared/PaddockSelect';
import type { ServicePlace } from '@/features/gestation/hooks/useServiceStartReview';

interface ServicePlaceChoiceFieldProps {
	value: ServicePlace;
	onChange: (place: ServicePlace) => void;
	/** Where the batch is today, for the first option; null = in no paddock, undefined = still reading. */
	currentPaddockName: string | null | undefined;
	error?: string;
	/** A planned order keeps a paddock or where the batch is: «sin registrar» is decided at the start. */
	allowUnregistered?: boolean;
}

/** «¿Dónde se hace el servicio?»: where the batch is (default), another paddock, or a place not registered. */
export default function ServicePlaceChoiceField({
	value,
	onChange,
	currentPaddockName,
	error,
	allowUnregistered = true
}: ServicePlaceChoiceFieldProps) {
	const pick = (mode: string) => {
		if (mode === 'PADDOCK') onChange({ mode: 'PADDOCK', paddockId: null });
		else if (mode === 'UNREGISTERED') onChange({ mode: 'UNREGISTERED' });
		else onChange({ mode: 'WHERE_BATCH_IS' });
	};

	return (
		<Box>
			<Typography
				variant="subtitle2"
				sx={{ fontWeight: 700, mb: 0.5 }}
			>
				¿Dónde se hace el servicio?
			</Typography>
			<RadioGroup
				value={value.mode}
				onChange={(e) => pick(e.target.value)}
			>
				<FormControlLabel
					value="WHERE_BATCH_IS"
					control={<Radio size="small" />}
					label={
						<Typography variant="body2">
							Donde está el lote{' '}
							<Typography
								component="span"
								variant="body2"
								sx={{ fontWeight: 700 }}
							>
								{currentPaddockName === undefined
									? '…'
									: (currentPaddockName ?? '(no está en ningún potrero cargado)')}
							</Typography>
						</Typography>
					}
				/>
				<FormControlLabel
					value="PADDOCK"
					control={<Radio size="small" />}
					label={<Typography variant="body2">En otro potrero</Typography>}
				/>
				{value.mode === 'PADDOCK' && (
					<Box sx={{ pl: 4, pb: 1, maxWidth: 420 }}>
						<PaddockSelect
							label="Potrero del servicio"
							value={value.paddockId ? String(value.paddockId) : ''}
							onChange={(id) => onChange({ mode: 'PADDOCK', paddockId: id ? Number(id) : null })}
							error={error}
						/>
					</Box>
				)}
				{allowUnregistered && (
					<FormControlLabel
						value="UNREGISTERED"
						control={<Radio size="small" />}
						label={<Typography variant="body2">En un lugar sin registrar</Typography>}
					/>
				)}
			</RadioGroup>
		</Box>
	);
}
