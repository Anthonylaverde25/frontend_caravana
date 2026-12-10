import { ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export type AccountingViewMode = 'table' | 'chart';

interface ViewModeToggleProps {
	value: AccountingViewMode;
	onChange: (mode: AccountingViewMode) => void;
	label: string;
}

/** Compact segmented switch (Tabla | Gráfico) matching AccountingFilterBar preset styling. */
export default function ViewModeToggle({ value, onChange, label }: ViewModeToggleProps) {
	return (
		<ToggleButtonGroup
			size="small"
			exclusive
			value={value}
			aria-label={`Formato de visualización de ${label}`}
			onChange={(_, next: AccountingViewMode | null) => {
				if (next) onChange(next);
			}}
			sx={{
				flexShrink: 0,
				'& .MuiToggleButton-root': {
					px: 1,
					py: 0.35,
					gap: 0.5,
					fontSize: '0.71rem',
					fontWeight: 600,
					textTransform: 'none',
					color: 'text.secondary',
					borderColor: 'divider',
					lineHeight: 1.2,
					'&.Mui-selected': {
						color: 'text.primary',
						bgcolor: 'action.selected',
						'&:hover': { bgcolor: 'action.selected' }
					}
				}
			}}
		>
			<ToggleButton value="table" aria-label="Ver como tabla">
				<Tooltip title="Ver como tabla" enterDelay={400}>
					<span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
						<FuseSvgIcon size={13}>heroicons-outline:table-cells</FuseSvgIcon>
						Tabla
					</span>
				</Tooltip>
			</ToggleButton>
			<ToggleButton value="chart" aria-label="Ver como gráfico">
				<Tooltip title="Ver como gráfico de barras" enterDelay={400}>
					<span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
						<FuseSvgIcon size={13}>heroicons-outline:chart-bar</FuseSvgIcon>
						Gráfico
					</span>
				</Tooltip>
			</ToggleButton>
		</ToggleButtonGroup>
	);
}
