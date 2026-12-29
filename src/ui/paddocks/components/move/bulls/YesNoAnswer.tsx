import { FormControlLabel, Radio, RadioGroup, Typography } from '@mui/material';

interface YesNoAnswerProps {
	/** null: not answered, nothing marked. */
	value: boolean | null;
	onChange: (answer: boolean) => void;
	yes: string;
	no: string;
}

export default function YesNoAnswer({ value, onChange, yes, no }: YesNoAnswerProps) {
	return (
		<RadioGroup
			value={value === null ? '' : String(value)}
			onChange={(e) => onChange(e.target.value === 'true')}
			sx={{ mt: 0.5 }}
		>
			{[
				['true', yes],
				['false', no]
			].map(([option, label]) => (
				<FormControlLabel
					key={option}
					value={option}
					control={
						<Radio
							size="small"
							sx={{ py: 0.5 }}
						/>
					}
					label={<Typography sx={{ fontSize: 'data' }}>{label}</Typography>}
				/>
			))}
		</RadioGroup>
	);
}
