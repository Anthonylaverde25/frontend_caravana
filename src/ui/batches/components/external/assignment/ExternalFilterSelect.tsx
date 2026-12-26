import { FormControl, InputAdornment, MenuItem, OutlinedInput, Select, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ExternalFilterSelectProps {
	value: number | '';
	onChange: (value: number | '') => void;
	options: { id: number; label: string }[];
	/** What it says with nothing chosen: "Todos los Lotes". */
	all: string;
	icon: string;
	minWidth: number;
}

/** A filter of the bar, by supplier or by batch. */
export function ExternalFilterSelect({ value, onChange, options, all, icon, minWidth }: ExternalFilterSelectProps) {
	return (
		<FormControl
			size="small"
			sx={{ minWidth: { xs: '100%', md: minWidth }, width: 'auto' }}
		>
			<Select
				displayEmpty
				value={value}
				onChange={(e) => onChange(e.target.value as number | '')}
				renderValue={(chosen: number | '') =>
					chosen === '' || chosen == null ? (
						<Typography sx={{ color: 'text.secondary', fontSize: 'data', lineHeight: 1.4 }}>
							{all}
						</Typography>
					) : (
						<Typography
							sx={{
								fontSize: 'data',
								lineHeight: 1.4,
								textOverflow: 'ellipsis',
								overflow: 'hidden',
								whiteSpace: 'nowrap'
							}}
						>
							{options.find((option) => option.id === chosen)?.label ?? ''}
						</Typography>
					)
				}
				input={
					<OutlinedInput
						size="small"
						startAdornment={
							<InputAdornment position="start">
								<FuseSvgIcon
									size={18}
									color="action"
								>
									{icon}
								</FuseSvgIcon>
							</InputAdornment>
						}
					/>
				}
				sx={{
					borderRadius: '6px',
					fontSize: 'data',
					'& .MuiOutlinedInput-root': {
						borderRadius: '6px',
						'& .MuiInputBase-input': { py: 1.15, fontSize: 'data', display: 'flex', alignItems: 'center' }
					},
					'& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
					'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'text.disabled' }
				}}
			>
				<MenuItem value="">{all}</MenuItem>
				{options.map((option) => (
					<MenuItem
						key={option.id}
						value={option.id}
					>
						{option.label}
					</MenuItem>
				))}
			</Select>
		</FormControl>
	);
}

export default ExternalFilterSelect;
