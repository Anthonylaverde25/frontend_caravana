import {
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	IconButton,
	Stack,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ActivityTotals } from '../../components/activity-transfer/activityTransfer';

interface ConfirmActivityTransferDialogProps {
	open: boolean;
	busy: boolean;
	sourceName: string;
	activities: ActivityTotals[];
	categoryChanges: number;
	/** Registering what already happened: its day, who did it and the chute data it writes. */
	registered?: { movementDate: string; isToday: boolean; responsable: string | null; chuteSummary: string | null };
	onClose: () => void;
	onConfirm: () => void;
	/** The paddock notice and question of this movement (P7). */
	paddocks?: React.ReactNode;
}

/** Last stop before the animals move: from where, to which activities and batches, and what changes. */
export default function ConfirmActivityTransferDialog({
	open,
	busy,
	sourceName,
	activities,
	categoryChanges,
	registered,
	onClose,
	onConfirm,
	paddocks
}: ConfirmActivityTransferDialogProps) {
	const head = activities.reduce((sum, a) => sum + a.head, 0);
	const dateLabel =
		!registered || registered.isToday ? 'con fecha de hoy' : `con fecha ${registered.movementDate.split('-').reverse().join('/')}`;

	return (
		<Dialog
			open={open}
			onClose={busy ? undefined : onClose}
			fullWidth
			maxWidth="xs"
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
					{registered ? 'Registrar transferencia' : 'Transferir ahora'}
				</Typography>
				<IconButton
					onClick={onClose}
					disabled={busy}
					size="small"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={1.5}>
					<Typography variant="body2">
						{`${head} animal(es) salen de ${sourceName}, ${dateLabel}:`}
					</Typography>
					{activities.map((activity) => (
						<Box key={activity.activityId}>
							<Typography
								variant="caption"
								sx={{ fontWeight: 800, color: activity.activityColor, textTransform: 'uppercase' }}
							>
								{`${activity.activityName} · ${activity.head} cab.`}
							</Typography>
							{activity.batches.map(({ ref, count }) => (
								<Stack
									key={ref.batchId}
									direction="row"
									justifyContent="space-between"
									sx={{ pl: 1 }}
								>
									<Typography
										variant="body2"
										sx={{ fontWeight: 700 }}
									>
										{ref.batchName}
									</Typography>
									<Typography
										variant="body2"
										sx={{ fontWeight: 800, color: 'primary.main' }}
									>
										{`${count} cab.`}
									</Typography>
								</Stack>
							))}
						</Box>
					))}
					{activities.length > 1 && (
						<Typography
							variant="caption"
							sx={{ fontWeight: 700 }}
						>
							{`Van a ${activities.length} actividades: se registran ${activities.length} órdenes, una por actividad.`}
						</Typography>
					)}
					<Typography
						variant="caption"
						color="text.secondary"
					>
						{categoryChanges > 0
							? `${categoryChanges} animal(es) cambian de categoría con el movimiento.`
							: // Only what was declared: a replacement heifer going to Invernada is asked right after.
								'Ningún cambio de categoría declarado.'}
					</Typography>
					{registered?.chuteSummary && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{`Datos de manga: ${registered.chuteSummary}.`}
						</Typography>
					)}
					{registered?.responsable && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{`Responsable: ${registered.responsable}.`}
						</Typography>
					)}
					{paddocks}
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
					onClick={onClose}
					disabled={busy}
					variant="text"
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					onClick={onConfirm}
					disabled={busy}
					variant="contained"
					startIcon={
						busy ? (
							<CircularProgress
								size={14}
								color="inherit"
							/>
						) : undefined
					}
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
					{busy
						? registered
							? 'Registrando…'
							: 'Transfiriendo…'
						: `${registered ? 'Registrar' : 'Transferir'} ${head} animal(es)`}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
