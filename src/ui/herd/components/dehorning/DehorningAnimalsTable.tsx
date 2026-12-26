import { Checkbox, Chip, Stack, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { DehorningRow } from '@/core/caravans/domain/rules/dehorning';

interface DehorningAnimalsTableProps {
	rows: DehorningRow[];
	selectedIds: Set<number>;
	rowErrors: Record<number, string[]>;
	onToggle: (caravanId: number) => void;
	onToggleAll: (checked: boolean) => void;
}

function formatAge(ageMonths: number | null): string {
	if (ageMonths == null) return '—';

	return `${ageMonths} ${ageMonths === 1 ? 'mes' : 'meses'}`;
}

/** Selectable troop grid for batch or selection-based dehorning. */
export function DehorningAnimalsTable({
	rows,
	selectedIds,
	rowErrors,
	onToggle,
	onToggleAll
}: DehorningAnimalsTableProps) {
	const { headSx, indexSx, textCellSx, zebraBg, selectedBg, errorRing } = useGridCellStyles();

	const selectableRows = rows.filter((row) => !row.disabledReason);
	const selectedSelectableCount = selectableRows.filter((row) => selectedIds.has(row.caravanId)).length;
	const allSelected = selectableRows.length > 0 && selectedSelectableCount === selectableRows.length;
	const someSelected = selectedSelectableCount > 0 && selectedSelectableCount < selectableRows.length;

	return (
		<SheetGrid
			minWidth={580}
			maxHeight={{ xs: 240, md: 300 }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>
						<Checkbox
							size="small"
							checked={allSelected}
							indeterminate={someSelected}
							disabled={selectableRows.length === 0}
							onChange={(e) => onToggleAll(e.target.checked)}
							inputProps={{ 'aria-label': 'Seleccionar todos los animales elegibles' }}
						/>
					</TableCell>
					<TableCell sx={headSx}>Caravana</TableCell>
					<TableCell sx={headSx}>Categoría / Etapa</TableCell>
					<TableCell sx={headSx}>Edad</TableCell>
					<TableCell sx={headSx}>Aviso</TableCell>
				</TableRow>
			</TableHead>
			<TableBody>
				{rows.map((row) => {
					const errors = rowErrors[row.caravanId] ?? [];
					const isDisabled = Boolean(row.disabledReason);
					const isChecked = !isDisabled && selectedIds.has(row.caravanId);
					const stageParts = [row.isNursing ? 'Mamón' : null, row.castrationLabel].filter(Boolean);
					const notice = errors.length > 0 ? errors.join(' ') : row.disabledReason;

					return (
						<TableRow
							key={row.caravanId}
							sx={{
								opacity: isDisabled ? 0.65 : 1,
								bgcolor: isChecked ? selectedBg : undefined,
								'&:nth-of-type(even)': isChecked ? undefined : { bgcolor: zebraBg }
							}}
						>
							<TableCell sx={indexSx}>
								<Checkbox
									size="small"
									checked={isChecked}
									disabled={isDisabled}
									onChange={() => onToggle(row.caravanId)}
									inputProps={{ 'aria-label': `Seleccionar ${row.label}` }}
								/>
							</TableCell>
							<SheetGridTagCell
								tag={row.label}
								caption={row.visualTag ? `Visual ${row.visualTag}` : undefined}
								error={errors.length > 0}
							/>
							<TableCell sx={textCellSx}>
								<Stack
									direction="row"
									spacing={0.75}
									alignItems="center"
									flexWrap="wrap"
									useFlexGap
								>
									<Typography sx={{ fontSize: 'support', fontWeight: 500 }}>
										{row.categoryName ?? row.categoryCode ?? 'Sin categoría'}
									</Typography>
									{stageParts.map((part) => (
										<Chip
											key={part}
											label={part}
											size="small"
											variant="outlined"
											sx={{ height: 20, fontSize: 'min' }}
										/>
									))}
								</Stack>
							</TableCell>
							<TableCell sx={{ ...textCellSx, whiteSpace: 'nowrap' }}>
								{formatAge(row.ageMonths)}
							</TableCell>
							<TableCell
								sx={{
									...textCellSx,
									...(errors.length > 0 ? errorRing : {}),
									color: errors.length > 0 ? 'error.main' : 'text.secondary',
									fontSize: 'data'
								}}
							>
								{notice || '—'}
							</TableCell>
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
}
