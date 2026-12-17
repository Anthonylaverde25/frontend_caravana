import { Box, TableCell, TableRow, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { unweighedLabel } from '@/core/batches/domain/rules/categorySexes';
import { formatWeight } from 'src/ui/batches/components/category-weight/categoryWeightModel';
import { EMPTY_VALUE } from '../../../utils/herdFormat';

interface HerdBatchCompositionRowProps {
	label: string;
	count: number;
	weighed: number;
	average: number | null;
	total: number | null;
	/** The color of its line in the weight chart. */
	color: string;
	/** A sex of the category above: indented and quieter. */
	isSex?: boolean;
}

const middle = { px: 0.5 } as const;

/** One category of a batch, or one sex of it: its head, its average and the kilos it adds up to. */
export function HerdBatchCompositionRow({
	label,
	count,
	weighed,
	average,
	total,
	color,
	isSex = false
}: HerdBatchCompositionRowProps) {
	const { textCellSx } = useGridCellStyles();
	const cell = {
		...textCellSx,
		height: isSex ? 30 : 36,
		fontSize: isSex ? '0.75rem' : '0.78rem',
		color: isSex ? 'text.secondary' : 'text.primary',
		bgcolor: 'background.paper'
	} as const;
	const missing = unweighedLabel(count, weighed);

	return (
		<TableRow>
			<TableCell
				sx={{
					...cell,
					pl: isSex ? 4.25 : 3,
					pr: 0.5,
					whiteSpace: 'normal',
					lineHeight: 1.25,
					fontWeight: isSex ? 400 : 500
				}}
			>
				<Box
					component="span"
					sx={{
						display: 'inline-block',
						width: 10,
						height: 3,
						mr: 0.75,
						verticalAlign: 'middle',
						borderRadius: '2px',
						bgcolor: color
					}}
				/>
				{label}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...cell, ...middle }}
			>
				{count}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...cell, ...middle }}
			>
				{missing && (
					<Tooltip title={`${missing[0].toUpperCase()}${missing.slice(1)}: el total suma sólo las pesadas`}>
						<Box
							component="span"
							sx={{
								mr: 0.5,
								display: 'inline-flex',
								verticalAlign: 'text-bottom',
								color: 'warning.dark'
							}}
						>
							<FuseSvgIcon size={14}>heroicons-outline:exclamation-triangle</FuseSvgIcon>
						</Box>
					</Tooltip>
				)}
				{weighed}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...cell, ...middle, fontWeight: isSex ? 500 : 600 }}
			>
				{average === null ? EMPTY_VALUE : formatWeight(average)}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...cell, pl: 0.75, pr: 3, fontWeight: isSex ? 500 : 600 }}
			>
				{total === null ? EMPTY_VALUE : formatWeight(total, 0)}
			</TableCell>
		</TableRow>
	);
}

export default HerdBatchCompositionRow;
