import { useState } from 'react';
import {
	Box,
	Button,
	Checkbox,
	Dialog,
	DialogContent,
	FormHelperText,
	IconButton,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { BreedingFemale } from '@/core/batches/domain/breedingStep';

interface PregnantPickerDialogProps {
	batchName: string;
	females: BreedingFemale[];
	/** The ones that pass now. */
	chosenIds: number[];
	onClose: () => void;
	onChosen: (ids: number[]) => void;
}

const captionOf = (female: BreedingFemale) =>
	[
		female.calved ? 'Parida' : 'Preñada',
		female.asks_replacement ? (female.cull_cow ? 'de descarte' : 'no es de Reposición') : null,
		female.for_sale ? 'para venta' : null
	]
		.filter(Boolean)
		.join(' · ');

/** «Elegir cuáles»: the pregnant ones that pass to Cría. */
export default function PregnantPickerDialog({
	batchName,
	females,
	chosenIds,
	onClose,
	onChosen
}: PregnantPickerDialogProps) {
	const [chosen, setChosen] = useState<ReadonlySet<number>>(() => new Set(chosenIds));
	const [error, setError] = useState(false);
	const { cellSx, headSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();

	const change = (next: Set<number>) => {
		setChosen(next);
		setError(false);
	};
	const toggle = (id: number) => {
		const next = new Set(chosen);

		if (!next.delete(id)) next.add(id);

		change(next);
	};
	const accept = () => {
		if (chosen.size === 0) {
			setError(true);
			return;
		}

		onChosen(females.filter((f) => chosen.has(f.caravan_id)).map((f) => f.caravan_id));
	};

	return (
		<Dialog
			open
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' }
			}}
		>
			<Box
				sx={{
					p: 2,
					px: 3,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Typography
					variant="h6"
					sx={{ fontSize: 'section', fontWeight: 600 }}
				>
					¿Cuáles pasan a Cría?
				</Typography>
				<IconButton
					onClick={onClose}
					aria-label="Cerrar"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<DialogContent sx={{ p: 3 }}>
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ mb: 1.5 }}
				>
					{batchName} · pasan {chosen.size} de {females.length}
				</Typography>
				<SheetGrid
					minWidth={380}
					maxHeight={360}
				>
					<TableHead>
						<TableRow>
							<TableCell
								align="center"
								sx={{ ...headSx, width: 44 }}
							>
								<Checkbox
									size="small"
									checked={chosen.size === females.length}
									indeterminate={chosen.size > 0 && chosen.size < females.length}
									onChange={(e) =>
										change(new Set(e.target.checked ? females.map((f) => f.caravan_id) : []))
									}
									inputProps={{ 'aria-label': 'Todas' }}
								/>
							</TableCell>
							<TableCell sx={headSx}>Caravana</TableCell>
							<TableCell sx={{ ...headSx, width: 110 }}>Peso (kg)</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{females.map((female, index) => {
							const on = chosen.has(female.caravan_id);

							return (
								<TableRow
									key={female.caravan_id}
									onClick={() => toggle(female.caravan_id)}
									sx={{
										cursor: 'pointer',
										bgcolor: on ? selectedBg : index % 2 === 1 ? zebraBg : undefined
									}}
								>
									<TableCell
										align="center"
										sx={cellSx}
									>
										<Checkbox
											size="small"
											checked={on}
											onClick={(e) => e.stopPropagation()}
											onChange={() => toggle(female.caravan_id)}
											inputProps={{ 'aria-label': female.identification }}
										/>
									</TableCell>
									<SheetGridTagCell
										tag={female.identification}
										caption={captionOf(female)}
									/>
									<TableCell sx={textCellSx}>{female.weight ?? 'Sin peso'}</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</SheetGrid>
				{error && <FormHelperText error>Elegí al menos una que pase a Cría.</FormHelperText>}
			</DialogContent>
			<Box
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between'
				}}
			>
				<Button
					onClick={onClose}
					sx={{ fontWeight: 600, textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={accept}
					sx={{
						px: 3.5,
						fontWeight: 600,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none'
					}}
				>
					Listo
				</Button>
			</Box>
		</Dialog>
	);
}
