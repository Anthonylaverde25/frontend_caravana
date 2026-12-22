import { Fragment } from 'react';
import { TableBody, TableCell, TableFooter, TableHead, TableRow } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { BatchCategoryCount } from '@/core/batches/domain/entities/BatchOverview';
import { categoryTitle, sexBreakdown, sexPlural } from '@/core/batches/domain/rules/categorySexes';
import {
	categoryColor,
	categorySexColor,
	formatWeight
} from 'src/ui/batches/components/category-weight/categoryWeightModel';
import { EMPTY_VALUE } from '../../../utils/herdFormat';
import HerdBatchCompositionRow from './HerdBatchCompositionRow';

interface HerdBatchCompositionTableProps {
	categories: BatchCategoryCount[];
	/** The lightest and the heaviest animal weighed, already formatted; no line without it. */
	range?: string;
}

const edgeLeft = { pl: 3, pr: 0.75 } as const;
const edgeRight = { pl: 0.75, pr: 3 } as const;
const middle = { px: 0.5 } as const;

/**
 * Who is in the batch and what each category weighs today, in a sheet that runs edge to edge. The
 * calves come whole and, under them, per sex: the two wean at different weights.
 */
export function HerdBatchCompositionTable({ categories, range }: HerdBatchCompositionTableProps) {
	const { isDark, headSx, textCellSx, headerBg } = useGridCellStyles();
	const head = {
		...headSx,
		height: 32,
		py: 0,
		boxSizing: 'border-box'
	} as const;
	const foot = {
		...textCellSx,
		height: 32,
		fontSize: '0.78rem',
		color: 'text.primary',
		bgcolor: headerBg
	} as const;
	const totalHead = categories.reduce((sum, category) => sum + category.count, 0);
	const totalWeighed = categories.reduce((sum, category) => sum + category.weighed_count, 0);
	const totalKg = categories.reduce((sum, category) => sum + (category.total_weight ?? 0), 0);

	return (
		<SheetGrid
			minWidth={280}
			borderless
			sx={{ height: 'auto', borderTop: 1, borderTopColor: 'divider' }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={{ ...head, ...edgeLeft }}>Categoría</TableCell>
					<TableCell
						align="right"
						sx={{ ...head, ...middle, width: 34 }}
					>
						Cab.
					</TableCell>
					<TableCell
						align="right"
						sx={{ ...head, ...middle, width: 54 }}
					>
						Pesadas
					</TableCell>
					<TableCell
						align="right"
						sx={{ ...head, ...middle, width: 48, whiteSpace: 'nowrap' }}
					>
						kg/cab
					</TableCell>
					<TableCell
						align="right"
						sx={{ ...head, ...edgeRight, width: 70, whiteSpace: 'nowrap' }}
					>
						Total kg
					</TableCell>
				</TableRow>
			</TableHead>
			<TableBody>
				{categories.map((category) => (
					<Fragment key={category.category_id ?? 'none'}>
						<HerdBatchCompositionRow
							label={categoryTitle(category)}
							count={category.count}
							weighed={category.weighed_count}
							average={category.average_weight}
							total={category.total_weight}
							color={categoryColor(category.category_id, isDark)}
						/>
						{sexBreakdown(category).map((part) => (
							<HerdBatchCompositionRow
								key={part.sex}
								label={sexPlural(part.sex)}
								count={part.count}
								weighed={part.weighed_count}
								average={part.average_weight}
								total={part.total_weight}
								color={categorySexColor(category.category_id, part.sex, isDark)}
								isSex
							/>
						))}
					</Fragment>
				))}
			</TableBody>
			<TableFooter>
				<TableRow>
					<TableCell sx={{ ...foot, ...edgeLeft, fontWeight: 600 }}>Total</TableCell>
					<TableCell
						align="right"
						sx={{ ...foot, ...middle, fontWeight: 600 }}
					>
						{totalHead}
					</TableCell>
					<TableCell
						align="right"
						sx={{ ...foot, ...middle, fontWeight: 600 }}
					>
						{totalWeighed}
					</TableCell>
					<TableCell
						align="right"
						sx={{ ...foot, ...middle, color: 'text.secondary' }}
					>
						{EMPTY_VALUE}
					</TableCell>
					<TableCell
						align="right"
						sx={{ ...foot, ...edgeRight, fontWeight: 600 }}
					>
						{totalWeighed > 0 ? formatWeight(totalKg, 0) : EMPTY_VALUE}
					</TableCell>
				</TableRow>
				{range !== undefined && (
					<TableRow>
						<TableCell
							colSpan={2}
							sx={{
								...foot,
								...edgeLeft,
								fontSize: '0.75rem',
								color: 'text.secondary',
								borderRight: 0
							}}
						>
							Rango de pesos
						</TableCell>
						<TableCell
							colSpan={3}
							align="right"
							sx={{
								...foot,
								...edgeRight,
								fontSize: '0.75rem',
								fontWeight: 500,
								whiteSpace: 'nowrap'
							}}
						>
							{range}
						</TableCell>
					</TableRow>
				)}
			</TableFooter>
		</SheetGrid>
	);
}

export default HerdBatchCompositionTable;
