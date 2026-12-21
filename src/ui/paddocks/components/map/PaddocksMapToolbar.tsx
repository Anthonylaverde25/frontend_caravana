import { Box, FormControlLabel, Switch, ToggleButton, ToggleButtonGroup } from '@mui/material';

export type PaddocksMapMode = 'view' | 'edit';

interface PaddocksMapToolbarProps {
	mode: PaddocksMapMode;
	onModeChange: (mode: PaddocksMapMode) => void;
	/** Drawing is a catalog change: only with settings.livestock.write (MP2). */
	canEdit: boolean;
	labels: boolean;
	onLabelsChange: (labels: boolean) => void;
}

/** Above the map: see or edit the outlines, and roads and place names on or off (MP6). */
export default function PaddocksMapToolbar({
	mode,
	onModeChange,
	canEdit,
	labels,
	onLabelsChange
}: PaddocksMapToolbarProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				gap: 2,
				mb: 1.5,
				flexWrap: 'wrap'
			}}
		>
			{canEdit ? (
				<ToggleButtonGroup
					size="small"
					exclusive
					value={mode}
					onChange={(_, next: PaddocksMapMode | null) => next && onModeChange(next)}
				>
					<ToggleButton
						value="view"
						sx={{ textTransform: 'none', px: 2 }}
					>
						Ver
					</ToggleButton>
					<ToggleButton
						value="edit"
						sx={{ textTransform: 'none', px: 2 }}
					>
						Editar contornos
					</ToggleButton>
				</ToggleButtonGroup>
			) : (
				<span />
			)}
			<FormControlLabel
				control={
					<Switch
						size="small"
						checked={labels}
						onChange={(e) => onLabelsChange(e.target.checked)}
					/>
				}
				label="Rutas y nombres"
				slotProps={{ typography: { variant: 'body2' } }}
			/>
		</Box>
	);
}
