import {
	Box,
	FormControl,
	FormControlLabel,
	FormHelperText,
	FormLabel,
	Radio,
	RadioGroup,
	Typography
} from '@mui/material';
import type { PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import { LAND_USE_HELP, LAND_USE_LABEL, LAND_USES } from '@/core/paddocks/domain/rules/paddockCoverRules';

interface LandUseOptionsProps {
	question: string;
	value: PaddockLandUse | null;
	onChange: (value: PaddockLandUse) => void;
	error?: string;
}

/** The four uses of a paddock, each with what it means. None is preselected. */
export default function LandUseOptions({ question, value, onChange, error }: LandUseOptionsProps) {
	return (
		<FormControl error={!!error}>
			<FormLabel sx={{ mb: 1, fontSize: '0.875rem', fontWeight: 600 }}>{question}</FormLabel>
			<RadioGroup
				value={value ?? ''}
				onChange={(event) => onChange(event.target.value as PaddockLandUse)}
				sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' }, columnGap: 2, rowGap: 1 }}
			>
				{LAND_USES.map((use) => (
					<FormControlLabel
						key={use}
						value={use}
						control={<Radio size="small" />}
						sx={{ alignItems: 'flex-start', m: 0, '& .MuiRadio-root': { pt: 0.5, pl: 0 } }}
						label={
							<Box>
								<Typography sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
									{LAND_USE_LABEL[use]}
								</Typography>
								<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
									{LAND_USE_HELP[use]}
								</Typography>
							</Box>
						}
					/>
				))}
			</RadioGroup>
			{error && <FormHelperText sx={{ mx: 0 }}>{error}</FormHelperText>}
		</FormControl>
	);
}
