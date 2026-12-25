import { Box, TableCell, TableFooter, TableRow } from '@mui/material';
import { useListingCellStyles } from './useListingCellStyles';

interface ListingFootProps {
	/** "28 de 28 lotes", under the names. */
	label: string;
	/** Columns before the total, the grey one included. */
	labelSpan: number;
	total: number;
	/** What the total counts, written where there are no columns to say it: "cabezas". */
	totalName: string;
	/** Columns after the total. */
	restSpan: number;
}

/** The foot of a listing: how many rows there are and the total of its main figure. */
export default function ListingFoot({ label, labelSpan, total, totalName, restSpan }: ListingFootProps) {
	const { foot, indexSx } = useListingCellStyles();
	const figure = total.toLocaleString('es-AR');

	return (
		<TableFooter>
			<TableRow>
				<TableCell sx={{ ...foot, width: indexSx.width, borderRight: 0, display: { xs: 'none !important', sm: 'table-cell !important' } }} />
				<TableCell
					colSpan={labelSpan - 1}
					sx={foot}
				>
					{label}
					<Box
						component="span"
						sx={{ display: { sm: 'none' } }}
					>
						{` · ${figure} ${totalName}`}
					</Box>
				</TableCell>
				<TableCell
					align="right"
					title={`${figure} ${totalName}`}
					sx={{ ...foot, display: { xs: 'none !important', sm: 'table-cell !important' } }}
				>
					{figure}
				</TableCell>
				<TableCell
					colSpan={restSpan}
					sx={{ ...foot, display: { xs: 'none !important', sm: 'table-cell !important' } }}
				/>
			</TableRow>
		</TableFooter>
	);
}
