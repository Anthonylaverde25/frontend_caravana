import { Chip, FormControl, MenuItem, Select, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { BatchOptionCount } from '@/ui/batches/components/filters/types';

interface BatchPaddockFilterProps {
	value: number | 'ALL' | 'NONE';
	options: BatchOptionCount[];
	onChange: (value: number | 'ALL' | 'NONE') => void;
}

/** "Potrero: todos / Potrero Sur / … / Sin potrero", with the batch count of each. */
export default function BatchPaddockFilter({ value, options, onChange }: BatchPaddockFilterProps) {
	const isDark = useTheme().palette.mode === 'dark';
	if (options.length === 0) return null;

	const label = (v: number | 'ALL' | 'NONE') =>
		v === 'ALL' ? 'Todos los potreros' : v === 'NONE' ? 'Sin potrero' : (options.find((o) => o.id === v)?.name ?? 'Potrero');

	return (
		<FormControl size="small" sx={{ minWidth: 180, bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#ffffff', borderRadius: '6px' }}>
			<Select
				value={value === 'ALL' || value === 'NONE' ? value : String(value)}
				onChange={(e) => {
					const v = e.target.value;
					onChange(v === 'ALL' || v === 'NONE' ? v : Number(v));
				}}
				renderValue={(selected) => (
					<Stack direction="row" spacing={1} alignItems="center">
						<FuseSvgIcon size={16} sx={{ color: value === 'ALL' ? 'text.secondary' : 'primary.main' }}>heroicons-outline:map-pin</FuseSvgIcon>
						<Typography variant="body2" sx={{ fontSize: '0.82rem', fontWeight: value === 'ALL' ? 500 : 700 }}>
							{label(selected === 'ALL' || selected === 'NONE' ? selected : Number(selected))}
						</Typography>
					</Stack>
				)}
				sx={{ borderRadius: '6px', '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0' } }}
			>
				<MenuItem value="ALL">
					<em>Todos los potreros</em>
				</MenuItem>
				{options.map((o) => (
					<MenuItem key={o.code ?? o.id} value={o.code === 'NONE' ? 'NONE' : String(o.id)}>
						<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: '100%' }}>
							<Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{o.name}</Typography>
							<Chip size="small" label={o.count} sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'action.hover' }} />
						</Stack>
					</MenuItem>
				))}
			</Select>
		</FormControl>
	);
}
