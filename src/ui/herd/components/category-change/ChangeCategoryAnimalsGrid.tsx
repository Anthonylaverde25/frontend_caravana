import { IconButton, TableBody, TableCell, TableHead, TableRow, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { pairLabel, type CategoryChangeAnimal } from '@/core/caravans/domain/rules/changeCategory';

interface ChangeCategoryAnimalsGridProps {
	animals: CategoryChangeAnimal[];
	targetLabel: string | null;
	/** Backend answer on confirm, by caravan id. */
	errors: Record<number, string[]>;
	/** Takes a refused animal out of the selection; absent with a single one left. */
	onRemove?: (caravanId: number) => void;
}

/** The animals that change: current category, the one they take, and the backend's objection. */
export function ChangeCategoryAnimalsGrid({ animals, targetLabel, errors, onRemove }: ChangeCategoryAnimalsGridProps) {
	const { headSx, indexSx, textCellSx, zebraBg, errorRing } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={520}
			maxHeight={{ xs: 260, md: 300 }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={headSx}>Caravana</TableCell>
					<TableCell sx={headSx}>Categoría actual</TableCell>
					<TableCell sx={headSx}>Pasa a</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{animals.map((animal, index) => {
					const messages = errors[animal.id] ?? [];

					return (
						<TableRow
							key={animal.id}
							sx={{ '&:nth-of-type(even)': { bgcolor: zebraBg } }}
						>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<SheetGridTagCell
								tag={animal.label}
								caption={animal.sex === 'H' ? 'Hembra' : animal.sex === 'M' ? 'Macho' : undefined}
								error={messages.length > 0}
							/>
							<TableCell sx={textCellSx}>
								{pairLabel(animal.categoryName, animal.subcategoryName)}
							</TableCell>
							<TableCell
								sx={{ ...textCellSx, fontWeight: 600, ...(messages.length > 0 ? errorRing : {}) }}
							>
								{targetLabel ?? '—'}
							</TableCell>
							<SheetGridStatusCell
								error={messages.length > 0 ? messages.join(' ') : undefined}
								keepChildren
							>
								{onRemove && (
									<Tooltip title="Quitar de la selección">
										<IconButton
											size="small"
											onClick={() => onRemove(animal.id)}
										>
											<FuseSvgIcon size={15}>heroicons-outline:x-mark</FuseSvgIcon>
										</IconButton>
									</Tooltip>
								)}
							</SheetGridStatusCell>
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
}

export default ChangeCategoryAnimalsGrid;
