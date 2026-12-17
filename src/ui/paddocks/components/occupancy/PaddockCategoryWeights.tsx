import { Box, Tooltip, Typography } from '@mui/material';
import type { PaddockCategoryWeight } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { categoryTitle, sexBreakdown, sexPlural, unweighedLabel } from '@/core/batches/domain/rules/categorySexes';

const kg = (value: number | null) => `${Math.round(value ?? 0).toLocaleString('es-AR')} kg`;

const figureSx = {
	fontWeight: 700,
	color: 'text.primary',
	fontVariantNumeric: 'tabular-nums'
} as const;

const labelSx = {
	fontSize: '0.7rem',
	fontWeight: 700,
	textTransform: 'uppercase',
	letterSpacing: '0.04em',
	color: 'text.secondary',
	mr: 0.5
} as const;

/** One category across the batches of the paddock: its average, its kilos and, for calves, each sex. */
function CategoryWeight({ category }: { category: PaddockCategoryWeight }) {
	const missing = unweighedLabel(category.heads, category.weighed);
	const sexes = sexBreakdown(category).filter((part) => part.averageKg !== null);

	return (
		<Tooltip title={`${category.weighed} de ${category.heads} cabezas pesadas`}>
			<Typography
				component="span"
				sx={{ fontSize: '0.78rem', color: 'text.secondary', cursor: 'default' }}
			>
				{`${categoryTitle(category)} `}
				<Box
					component="span"
					sx={figureSx}
				>
					{`${kg(category.averageKg)}/cab`}
				</Box>
				{` · ${kg(category.totalKg)} en total`}
				{sexes.length > 0 &&
					` (${sexes.map((part) => `${sexPlural(part.sex)} ${kg(part.averageKg)}/cab, ${kg(part.totalKg)}`).join(' · ')})`}
				{missing && (
					<Box
						component="span"
						sx={{ color: 'warning.dark', fontWeight: 600 }}
					>
						{` · ${missing}`}
					</Box>
				)}
			</Typography>
		</Tooltip>
	);
}

/** The weight of each category in the paddock, in one wrapping row under the figures. */
export default function PaddockCategoryWeights({ categories }: { categories: PaddockCategoryWeight[] }) {
	return (
		<Box
			sx={{
				mt: 1.5,
				pt: 1.25,
				borderTop: 1,
				borderColor: 'divider',
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'baseline',
				columnGap: 2.5,
				rowGap: 0.5
			}}
		>
			<Typography sx={labelSx}>Peso por categoría</Typography>
			{categories.map((category) => (
				<CategoryWeight
					key={category.categoryId ?? 'none'}
					category={category}
				/>
			))}
		</Box>
	);
}
