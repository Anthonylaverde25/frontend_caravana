import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SUGGESTED_CATEGORIES, type SuggestedQueryCategory } from '../../data/suggestedQueriesCatalog';

interface SuggestedCategoryFilterProps {
	selectedCategory: SuggestedQueryCategory;
	onSelectCategory: (category: SuggestedQueryCategory) => void;
	counts: Record<SuggestedQueryCategory, number>;
}

/**
 * Filter bar displaying categories with dynamic count badges.
 */
export function SuggestedCategoryFilter({ selectedCategory, onSelectCategory, counts }: SuggestedCategoryFilterProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'center',
				gap: 1,
				overflowX: 'auto',
				pb: 1,
				pt: 0.5,
				'::-webkit-scrollbar': { height: 4 },
				'::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 2 }
			}}
		>
			{SUGGESTED_CATEGORIES.map((cat) => {
				const isSelected = selectedCategory === cat.id;
				const count = counts[cat.id] ?? 0;

				return (
					<Chip
						key={cat.id}
						icon={<FuseSvgIcon size={14}>{cat.icon}</FuseSvgIcon>}
						label={`${cat.shortLabel} (${count})`}
						clickable
						onClick={() => onSelectCategory(cat.id)}
						color={isSelected ? 'primary' : 'default'}
						variant={isSelected ? 'filled' : 'outlined'}
						sx={{
							borderRadius: '6px',
							fontSize: '0.75rem',
							fontWeight: isSelected ? 600 : 500,
							height: 28,
							flexShrink: 0,
							borderColor: isSelected ? 'primary.main' : 'divider',
							bgcolor: isSelected ? 'primary.main' : 'background.paper',
							'&:hover': {
								bgcolor: isSelected ? 'primary.dark' : 'action.hover'
							}
						}}
					/>
				);
			})}
		</Box>
	);
}

export default SuggestedCategoryFilter;
