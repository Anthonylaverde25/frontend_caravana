import { Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import type { BullDestination } from '@/core/service-orders/domain/rules/bullDestinations';
import { bullDestinationItems } from './bullDestinationItems';

interface BullDestinationsTableProps {
	/** `origin`: the name of the batch he came from, when it is known. */
	bulls: { id: number; identification: string; origin: string | null }[];
	/** The batches that can take that bull. */
	batchesFor: (bullId: number) => BullDestination[];
	/** Bull id → the batch he goes to. */
	values: Record<number, number | null | undefined>;
	onChange: (bullId: number, batchId: number) => void;
	/** Marks the bulls still without a batch. */
	showErrors?: boolean;
	disabled?: boolean;
}

const headSx = { fontWeight: 600, fontSize: 'support' } as const;

/** One destination per bull, each with the batch he came from. Shared by "Retirar torada" and "Cerrar orden". */
export default function BullDestinationsTable({
	bulls,
	batchesFor,
	values,
	onChange,
	showErrors = false,
	disabled = false
}: BullDestinationsTableProps) {
	return (
		<Paper
			variant="outlined"
			sx={{ borderRadius: '6px', overflow: 'hidden' }}
		>
			<Table
				size="small"
				sx={{ tableLayout: 'fixed' }}
			>
				<TableHead sx={{ bgcolor: 'action.hover' }}>
					<TableRow>
						<TableCell sx={{ ...headSx, width: '42%' }}>Toro</TableCell>
						<TableCell sx={headSx}>Lote Destino</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{bulls.map((bull) => {
						const rowError = showErrors && !values[bull.id];

						return (
							<TableRow key={bull.id}>
								<TableCell sx={{ py: 1 }}>
									<Typography
										variant="body2"
										sx={{
											fontWeight: 600,
											fontVariantNumeric: 'tabular-nums',
											color: 'primary.main'
										}}
									>
										#{bull.identification}
									</Typography>
									<Typography
										variant="caption"
										color="text.secondary"
									>
										{bull.origin ? `Vino de ${bull.origin}` : 'Sin registro de origen'}
									</Typography>
								</TableCell>
								<TableCell sx={{ py: 1 }}>
									<TextField
										select
										size="small"
										variant="filled"
										fullWidth
										value={values[bull.id] || ''}
										onChange={(e) => onChange(bull.id, Number(e.target.value))}
										disabled={disabled}
										error={rowError}
										helperText={rowError ? 'Indicá a qué lote va.' : undefined}
										inputProps={{
											'aria-label': `Lote de destino de ${bull.identification}`
										}}
									>
										{bullDestinationItems(batchesFor(bull.id))}
									</TextField>
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</Paper>
	);
}
