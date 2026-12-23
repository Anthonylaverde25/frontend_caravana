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
import type { WaterloggingExtent } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import { EXTENT_HELP, EXTENT_LABEL, WATERLOGGING_EXTENTS } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';

interface WaterloggingExtentOptionsProps {
	question: string;
	value: WaterloggingExtent | null;
	onChange: (value: WaterloggingExtent) => void;
	error?: string;
}

/** A part or the whole paddock, each with what it means. None is preselected. */
export default function WaterloggingExtentOptions({
	question,
	value,
	onChange,
	error
}: WaterloggingExtentOptionsProps) {
	return (
		<FormControl error={!!error}>
			<FormLabel sx={{ mb: 1, fontSize: '0.875rem', fontWeight: 600 }}>{question}</FormLabel>
			<RadioGroup
				value={value ?? ''}
				onChange={(event) => onChange(event.target.value as WaterloggingExtent)}
				sx={{
					display: 'grid',
					gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' },
					columnGap: 2,
					rowGap: 1
				}}
			>
				{WATERLOGGING_EXTENTS.map((extent) => (
					<FormControlLabel
						key={extent}
						value={extent}
						control={<Radio size="small" />}
						sx={{ alignItems: 'flex-start', m: 0, '& .MuiRadio-root': { pt: 0.5, pl: 0 } }}
						label={
							<Box>
								<Typography sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
									{EXTENT_LABEL[extent]}
								</Typography>
								<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
									{EXTENT_HELP[extent]}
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
