import { Chip, FormControl, MenuItem, Select, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { BatchOptionCount } from '@/ui/batches/components/filters/types';

interface BatchPaddockFilterProps {
	value: number | 'ALL' | 'NONE';
	options: BatchOptionCount[];
	onChange: (value: number | 'ALL' | 'NONE') => void;
}

/** "Potrero: todos / Potrero Sur / … / Sin potrero", with the batch count of each. */
export default function BatchPaddockFilter({ value, options, onChange }: BatchPaddockFilterProps) {
	if (options.length === 0) return null;

	const label = (v: number | 'ALL' | 'NONE') =>
		v === 'ALL' ? 'Todos los potreros' : v === 'NONE' ? 'Sin potrero' : (options.find((o) => o.id === v)?.name ?? 'Potrero');

	return (
		<FormControl size="small" sx={{ minWidth: 180, bgcolor: 'background.paper', borderRadius: '6px' }}>
			<Select
				value={value === 'ALL' || value === 'NONE' ? value : String(value)}
				onChange={(e) => {
					const v = e.target.value;
					onChange(v === 'ALL' || v === 'NONE' ? v : Number(v));
				}}
				renderValue={(selected) => (
					<Stack direction="row" spacing={1} alignItems="center">
						<FuseSvgIcon size={16} sx={{ color: value === 'ALL' ? 'text.secondary' : 'primary.main' }}>heroicons-outline:map-pin</FuseSvgIcon>
						<Typography variant="body2" sx={{ fontSize: 'support', fontWeight: value === 'ALL' ? 500 : 600 }}>
							{label(selected === 'ALL' || selected === 'NONE' ? selected : Number(selected))}
						</Typography>
					</Stack>
				)}
				sx={{ borderRadius: '6px', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' } }}
			>
				<MenuItem value="ALL">
					<em>Todos los potreros</em>
				</MenuItem>
				{options.map((o) => (
					<MenuItem key={o.code ?? o.id} value={o.code === 'NONE' ? 'NONE' : String(o.id)}>
						<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: '100%' }}>
							<Typography variant="body2" sx={{ fontSize: 'support' }}>{o.name}</Typography>
							<Chip size="small" label={o.count} sx={{ height: 18, fontSize: 'min', fontWeight: 600, bgcolor: 'action.hover' }} />
						</Stack>
					</MenuItem>
				))}
			</Select>
		</FormControl>
	);
}
