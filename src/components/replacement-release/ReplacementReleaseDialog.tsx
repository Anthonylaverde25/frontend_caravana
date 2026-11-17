import {
	Alert,
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	IconButton,
	Stack,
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
import type { ReplacementReleaseAnimal } from './replacementReleaseConfirmation';

interface ReplacementReleaseDialogProps {
	open: boolean;
	message: string;
	animals: ReplacementReleaseAnimal[];
	onCancel: () => void;
	onConfirm: () => void;
}

/**
 * Before replacement heifers go to Invernada: who stops being replacement and where they go. The
 * movement is not refused; the user confirms it or cancels it (nothing moves).
 */
function ReplacementReleaseDialog({ open, message, animals, onCancel, onConfirm }: ReplacementReleaseDialogProps) {
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();

	return (
		<Dialog
			open={open}
			onClose={onCancel}
			fullWidth
			maxWidth="md"
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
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
					sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
				>
					Animales de reposición a Invernada
				</Typography>
				<IconButton
					onClick={onCancel}
					size="small"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2}>
					<Alert
						severity="warning"
						icon={<FuseSvgIcon size={18}>heroicons-outline:exclamation-triangle</FuseSvgIcon>}
						sx={{ borderRadius: '6px', fontSize: '0.8rem' }}
					>
						{message} Invernada es engorde para faena: siguen en su categoría, sin la subcategoría
						Reposición. El cambio queda en el historial de categorías de cada animal.
					</Alert>

					<SheetGrid
						minWidth={640}
						maxHeight={320}
					>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={{ ...headSx, width: 120 }}>Caravana</TableCell>
								<TableCell sx={headSx}>Hoy</TableCell>
								<TableCell sx={headSx}>Pasa a</TableCell>
								<TableCell sx={headSx}>Lote destino</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{animals.map((animal, index) => (
								<TableRow
									key={animal.caravan_id}
									sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}
								>
									<TableCell sx={indexSx}>{index + 1}</TableCell>
									<SheetGridTagCell tag={animal.identification} />
									<TableCell sx={textCellSx}>{animal.from_label}</TableCell>
									<TableCell sx={{ ...textCellSx, fontWeight: 700 }}>{animal.to_label}</TableCell>
									<TableCell sx={textCellSx}>
										{animal.target_batch_name}
										<Typography
											component="span"
											sx={{ fontSize: '0.72rem', color: 'text.secondary', ml: 0.5 }}
										>
											· {animal.target_activity_name}
										</Typography>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</SheetGrid>
				</Stack>
			</DialogContent>

			<DialogActions
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center'
				}}
			>
				<Button
					onClick={onCancel}
					variant="text"
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar movimiento
				</Button>
				<Button
					onClick={onConfirm}
					variant="contained"
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 700,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					Confirmar movimiento
				</Button>
			</DialogActions>
		</Dialog>
	);
}

export default ReplacementReleaseDialog;
