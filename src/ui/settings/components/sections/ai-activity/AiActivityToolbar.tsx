import { InputAdornment, MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { AiChannelCode, AiWriteActionCode } from '@/features/ai-activity/types';
import { ACTIONS, CHANNELS } from './aiActivityFormat';

export interface AiActivityToolbarValue {
	channel: AiChannelCode | 'all';
	action: AiWriteActionCode | '';
	from: string;
	to: string;
	query: string;
}

interface AiActivityToolbarProps {
	value: AiActivityToolbarValue;
	onChange: (patch: Partial<AiActivityToolbarValue>) => void;
	/** Per channel, under the other filters. */
	counts: Record<AiChannelCode, number> | undefined;
}

const filledSx = { borderRadius: '8px', bgcolor: 'action.hover', height: 40 };

/** Above the grid: the channel with its counts, what was recorded, a range of days and a search. */
export default function AiActivityToolbar({ value, onChange, counts }: AiActivityToolbarProps) {
	const total = counts ? Object.values(counts).reduce((sum, n) => sum + n, 0) : undefined;

	return (
		<Stack spacing={1.5}>
			<Stack
				direction={{ xs: 'column', md: 'row' }}
				spacing={1.5}
				justifyContent="space-between"
				alignItems={{ xs: 'stretch', md: 'center' }}
			>
				<ToggleButtonGroup
					exclusive
					size="small"
					value={value.channel}
					onChange={(_, channel: AiActivityToolbarValue['channel'] | null) =>
						channel && onChange({ channel })
					}
					aria-label="Filtrar por canal"
					sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.75, gap: 0.75 } }}
				>
					<ToggleButton value="all">
						Todos
						{total !== undefined && <span style={{ fontWeight: 500, opacity: 0.8 }}>{total}</span>}
					</ToggleButton>
					{CHANNELS.map((c) => (
						<ToggleButton
							key={c.value}
							value={c.value}
						>
							<FuseSvgIcon size={16}>{c.icon}</FuseSvgIcon>
							{c.label}
							{counts && <span style={{ fontWeight: 500, opacity: 0.8 }}>{counts[c.value]}</span>}
						</ToggleButton>
					))}
				</ToggleButtonGroup>
				<TextField
					size="small"
					variant="filled"
					hiddenLabel
					placeholder="Buscar caravana, orden, tarea o texto"
					value={value.query}
					onChange={(e) => onChange({ query: e.target.value })}
					inputProps={{ 'aria-label': 'Buscar en los registros de IA' }}
					sx={{ width: { xs: '100%', md: 320 } }}
					InputProps={{
						disableUnderline: true,
						sx: filledSx,
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon
									size={18}
									sx={{ color: 'text.secondary' }}
								>
									heroicons-outline:magnifying-glass
								</FuseSvgIcon>
							</InputAdornment>
						)
					}}
				/>
			</Stack>
			<Stack
				direction={{ xs: 'column', sm: 'row' }}
				spacing={1.5}
			>
				<TextField
					select
					size="small"
					variant="filled"
					label="Qué registró"
					value={value.action}
					onChange={(e) => onChange({ action: e.target.value as AiActivityToolbarValue['action'] })}
					sx={{ width: { xs: '100%', sm: 260 } }}
					InputProps={{ disableUnderline: true, sx: { borderRadius: '8px', bgcolor: 'action.hover' } }}
				>
					<MenuItem value="">Todo</MenuItem>
					{ACTIONS.map((a) => (
						<MenuItem
							key={a.value}
							value={a.value}
						>
							{a.label}
						</MenuItem>
					))}
				</TextField>
				{(['from', 'to'] as const).map((key) => (
					<TextField
						key={key}
						type="date"
						size="small"
						variant="filled"
						label={key === 'from' ? 'Desde' : 'Hasta'}
						value={value[key]}
						onChange={(e) => onChange({ [key]: e.target.value })}
						InputLabelProps={{ shrink: true }}
						sx={{ width: { xs: '100%', sm: 180 } }}
						InputProps={{ disableUnderline: true, sx: { borderRadius: '8px', bgcolor: 'action.hover' } }}
					/>
				))}
			</Stack>
		</Stack>
	);
}
