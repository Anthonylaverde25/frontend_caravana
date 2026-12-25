import type { ReactNode } from 'react';
import { Box, Checkbox, TableCell, TableRow, Typography } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

interface AtFootTableBandProps {
	title: string;
	detail: string;
	actions?: ReactNode;
	colSpan: number;
	/** The calves of the group that can be picked, and how many of them are. */
	selectable: number;
	picked: number;
	onToggleAll: () => void;
}

/** The band over a group of calves: its box picks them all, and its work goes at the right end. */
export default function AtFootTableBand({
	title,
	detail,
	actions,
	colSpan,
	selectable,
	picked,
	onToggleAll
}: AtFootTableBandProps) {
	const { cellSx, headerBg, indexSx } = useGridCellStyles();

	return (
		<TableRow>
			<TableCell sx={{ ...indexSx, height: 40 }}>
				<Checkbox
					size="small"
					checked={selectable > 0 && picked === selectable}
					indeterminate={picked > 0 && picked < selectable}
					disabled={selectable === 0}
					onChange={onToggleAll}
					sx={{ p: 0.5 }}
					slotProps={{ input: { 'aria-label': `Elegir las crías de ${title}` } }}
				/>
			</TableCell>
			<TableCell
				colSpan={colSpan - 1}
				sx={{ ...cellSx, height: 40, px: 1.25, bgcolor: headerBg }}
			>
				<Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, minWidth: 0 }}>
					<Typography sx={{ fontSize: 'support', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{title}</Typography>
					<Typography
						noWrap
						title={detail}
						sx={{ flex: 1, minWidth: 0, fontSize: 'support', color: 'text.secondary' }}
					>
						{detail}
					</Typography>
					{actions}
				</Box>
			</TableCell>
		</TableRow>
	);
}
