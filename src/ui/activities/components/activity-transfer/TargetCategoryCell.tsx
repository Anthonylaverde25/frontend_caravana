import { MenuItem, TableCell, TextField } from '@mui/material';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

interface TargetCategoryCellProps {
	options: CategoryOption[];
	value: string | undefined;
	/** The animal's category now: a target equal to it is "no change". */
	currentKey: string | null;
	/** Not ticked or untagged: the animal does not move, so the cell does not apply. */
	disabled: boolean;
	onChange: (key: string) => void;
}

/** "Categoría destino": the category the animal takes in the new activity, editable per row. */
export default function TargetCategoryCell({
	options,
	value,
	currentKey,
	disabled,
	onChange
}: TargetCategoryCellProps) {
	const { cellSx, inputSx } = useGridCellStyles();
	const changed = Boolean(value) && value !== currentKey;
	const known = options.some((o) => o.key === value);

	return (
		<TableCell
			sx={cellSx}
			onClick={(e) => e.stopPropagation()}
		>
			<TextField
				select
				fullWidth
				size="small"
				disabled={disabled || options.length === 0}
				value={known ? value : ''}
				onChange={(e) => onChange(e.target.value)}
				SelectProps={{
					displayEmpty: true,
					renderValue: (key) =>
						options.find((o) => o.key === key)?.label ??
						(options.length === 0 ? 'Sin categorías' : 'Elegir…')
				}}
				sx={{
					...inputSx,
					'& .MuiSelect-select': {
						fontWeight: changed ? 700 : 400,
						color: changed ? 'primary.main' : 'text.primary'
					}
				}}
			>
				{options.map((option) => (
					<MenuItem
						key={option.key}
						value={option.key}
						sx={{ fontSize: '0.85rem', pl: option.subcategoryId ? 3 : 2 }}
					>
						{option.key === currentKey ? `${option.label} (actual)` : option.label}
					</MenuItem>
				))}
			</TextField>
		</TableCell>
	);
}
