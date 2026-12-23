import { Box, Checkbox, FormControlLabel, InputAdornment, TextField, Typography } from '@mui/material';
import type { PaddockEnvironmentCode } from '@/core/paddocks/domain/entities/PaddockEnvironment';
import { ENVIRONMENT_HELP, ENVIRONMENT_LABEL } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';

interface EnvironmentRowProps {
	code: PaddockEnvironmentCode;
	/** The hectares as written; undefined when the paddock does not have this kind of land. */
	hectares: string | undefined;
	/** "67 %" of the declared surface, when it can be told. */
	share: string | null;
	error?: string;
	onToggle: (on: boolean) => void;
	onHectares: (hectares: string) => void;
}

/** One kind of land: whether the paddock has it and, once marked, the hectares it takes up. */
export default function EnvironmentRow({ code, hectares, share, error, onToggle, onHectares }: EnvironmentRowProps) {
	const on = hectares !== undefined;
	const label = ENVIRONMENT_LABEL[code];

	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: { xs: 'wrap', sm: 'nowrap' },
				alignItems: 'center',
				columnGap: 2,
				rowGap: 0.5,
				minHeight: 64,
				py: 1,
				borderBottom: 1,
				borderColor: 'divider'
			}}
		>
			<FormControlLabel
				control={
					<Checkbox
						size="small"
						checked={on}
						onChange={(event) => onToggle(event.target.checked)}
					/>
				}
				sx={{ flex: '1 1 220px', m: 0, '& .MuiCheckbox-root': { pl: 0 } }}
				label={
					<Box>
						<Typography sx={{ fontSize: '0.875rem', fontWeight: 500 }}>{label}</Typography>
						<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
							{ENVIRONMENT_HELP[code]}
						</Typography>
					</Box>
				}
			/>
			{on && (
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pl: { xs: 3.5, sm: 0 } }}>
					<TextField
						variant="filled"
						size="small"
						hiddenLabel
						placeholder="Opcional"
						value={hectares}
						onChange={(event) => onHectares(event.target.value)}
						error={!!error}
						helperText={error}
						sx={{ width: 150 }}
						slotProps={{
							htmlInput: { inputMode: 'decimal', 'aria-label': `Superficie que ocupa: ${label}` },
							input: {
								sx: { bgcolor: 'action.hover' },
								endAdornment: <InputAdornment position="end">ha</InputAdornment>
							}
						}}
					/>
					<Typography
						sx={{
							width: 48,
							textAlign: 'right',
							fontSize: '0.8125rem',
							color: 'text.secondary',
							fontVariantNumeric: 'tabular-nums'
						}}
					>
						{share}
					</Typography>
				</Box>
			)}
		</Box>
	);
}
