import { InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BatchCategoryCount } from '@/core/batches/domain/entities/BatchOverview';

interface BatchCaravansToolbarProps {
	total: number | null;
	categories: BatchCategoryCount[];
	categoryId: number | null;
	search: string;
	onCategoryChange: (categoryId: number | null) => void;
	onSearchChange: (value: string) => void;
}

const ALL = 'all';

/** Above the batch's caravans, as in the items catalog: a search and one toggle per category with its count. */
export function BatchCaravansToolbar({
	total,
	categories,
	categoryId,
	search,
	onCategoryChange,
	onSearchChange
}: BatchCaravansToolbarProps) {
	const filterable = categories.filter((c) => c.category_id !== null && c.count > 0);
	// Before the overview arrives, «Todas» counts the caravans the list already has.
	const all = categories.length > 0 ? categories.reduce((sum, c) => sum + c.count, 0) : (total ?? 0);

	return (
		<Stack
			direction={{ xs: 'column', sm: 'row' }}
			spacing={1.5}
			alignItems={{ sm: 'center' }}
			sx={{ flexWrap: 'wrap', gap: 1.5 }}
		>
			<TextField
				size="small"
				placeholder="Buscar por caravana"
				value={search}
				onChange={(e) => onSearchChange(e.target.value)}
				sx={{ minWidth: { xs: '100%', sm: 240 } }}
				InputProps={{
					startAdornment: (
						<InputAdornment position="start">
							<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
						</InputAdornment>
					)
				}}
			/>
			<ToggleButtonGroup
				size="small"
				exclusive
				value={categoryId ?? ALL}
				onChange={(_, next: number | typeof ALL | null) =>
					next !== null && onCategoryChange(next === ALL ? null : next)
				}
				aria-label="Filtrar por categoría"
				sx={{
					flexWrap: 'wrap',
					'& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.5 }
				}}
			>
				<ToggleButton value={ALL}>{`Todas ${all}`}</ToggleButton>
				{filterable.map((c) => (
					<ToggleButton
						key={c.category_id}
						value={c.category_id as number}
					>{`${c.name ?? 'Sin categoría'} ${c.count}`}</ToggleButton>
				))}
			</ToggleButtonGroup>
		</Stack>
	);
}

export default BatchCaravansToolbar;
