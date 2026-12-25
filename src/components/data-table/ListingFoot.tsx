import { Box, TableCell, TableFooter, TableRow } from '@mui/material';
import { useListingCellStyles } from './useListingCellStyles';

interface ListingFootProps {
	/** "28 de 28 lotes", under the names. */
	label: string;
	/** Columns before the total, the grey one included; every column when there is no total. */
	labelSpan: number;
	/** Its main figure added up, for a listing whose rows count something. */
	total?: number;
	/** What the total counts, written where there are no columns to say it: "cabezas". */
	totalName?: string;
	/** Columns after the total. */
	restSpan?: number;
}

const wideOnly = { display: { xs: 'none !important', sm: 'table-cell !important' } } as const;

/** The foot of a listing: how many rows there are and the total of its main figure. */
export default function ListingFoot({ label, labelSpan, total, totalName = '', restSpan = 0 }: ListingFootProps) {
	const { foot, indexSx } = useListingCellStyles();
	const figure = total?.toLocaleString('es-AR');

	return (
		<TableFooter>
			<TableRow>
				<TableCell sx={{ ...foot, width: indexSx.width, borderRight: 0, ...wideOnly }} />
				<TableCell
					colSpan={labelSpan - 1}
					sx={foot}
				>
					{label}
					{figure !== undefined && (
						<Box
							component="span"
							sx={{ display: { sm: 'none' } }}
						>
							{` · ${figure} ${totalName}`}
						</Box>
					)}
				</TableCell>
				{figure !== undefined && (
					<TableCell
						align="right"
						title={`${figure} ${totalName}`}
						sx={{ ...foot, ...wideOnly }}
					>
						{figure}
					</TableCell>
				)}
				{restSpan > 0 && (
					<TableCell
						colSpan={restSpan}
						sx={{ ...foot, ...wideOnly }}
					/>
				)}
			</TableRow>
		</TableFooter>
	);
}
