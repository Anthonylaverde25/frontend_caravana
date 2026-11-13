import { MenuItem, TextField } from '@mui/material';
import { CategoryNode } from '@/core/items/domain/rules/categoryTree';

const NONE = 0;

interface ItemCategoryFieldProps {
	value: number | null;
	onChange: (categoryId: number | null) => void;
	/** Active categories, depth-first. */
	categories: CategoryNode[];
}

/**
 * Indented by level, "Sin categoría" first. Categories are created only in Configuración → Categorías
 * de insumos (settings.supplies.write), never from here.
 */
export default function ItemCategoryField({ value, onChange, categories }: ItemCategoryFieldProps) {
	return (
		<TextField
			select
			label="Categoría"
			variant="filled"
			fullWidth
			value={value ?? NONE}
			onChange={(e) => {
				const id = Number(e.target.value);
				onChange(id === NONE ? null : id);
			}}
			helperText="Las categorías se crean en Configuración → Categorías de insumos."
			sx={{ bgcolor: 'action.hover' }}
		>
			<MenuItem value={NONE}>
				<em>Sin categoría</em>
			</MenuItem>
			{categories.map((c) => (
				<MenuItem key={c.id} value={c.id} sx={{ pl: 2 + c.depth * 2, fontWeight: c.depth === 0 ? 600 : 400 }}>
					{c.name}
				</MenuItem>
			))}
		</TextField>
	);
}
