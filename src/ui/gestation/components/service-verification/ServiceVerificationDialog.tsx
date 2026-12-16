import { Box, Button, CircularProgress, Dialog, DialogContent, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import PostpartumRestNotice from '../postpartum-rest/PostpartumRestNotice';
import type { ServiceVerification } from './useServiceVerification';
import VerificationOutcome from './VerificationOutcome';
import VerificationQuestions from './VerificationQuestions';

interface ServiceVerificationDialogProps {
	verification: ServiceVerification;
	/** «Soltar 3 toros», «Iniciar servicio». */
	submitLabel: string;
	busy: boolean;
}

const females = (n: number) => `${n} ${n === 1 ? 'vacía' : 'vacías'}`;

/**
 * The window before the bulls go out (D16): what to do with everyone who would be with them.
 * Nothing comes marked; «Volver» keeps everything loaded on the screen.
 */
export default function ServiceVerificationDialog({ verification, submitLabel, busy }: ServiceVerificationDialogProps) {
	const { open, back, confirm, place, rest } = verification;
	const { reading, questions } = place;
	const paddock = reading?.paddock ?? null;
	const served = (reading?.groups ?? []).filter((g) => g.kind === 'SERVED' && g.batch);
	const title = reading && !paddock && reading.exposure.bulls === 0 ? 'Antes de iniciar el servicio' : 'Antes de soltar los toros';
	const otherBatches = questions.some((g) => g.kind === 'OTHER_BATCH');

	return (
		<Dialog
			open={open}
			onClose={busy ? undefined : back}
			onClick={(event) => event.stopPropagation()}
			fullWidth
			maxWidth="sm"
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
					{otherBatches ? `Hay otros lotes en ${paddock?.name ?? 'el lugar'}` : title}
				</Typography>
				<IconButton
					onClick={back}
					disabled={busy}
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2}>
					{served.length > 0 && (
						<Typography sx={{ fontSize: '0.875rem' }}>
							{`${served.length === 1 ? 'Para el servicio' : `Para el servicio marcaste ${served.length} lotes`}: ${served
								.map((g) => `${g.batch!.name} (${females(g.counts?.apt ?? 0)})`)
								.join(', ')}.`}
							{otherBatches && ' En el potrero también están estos. ¿Qué hacemos con ellos?'}
						</Typography>
					)}
					<VerificationQuestions
						reading={reading}
						placePaddockId={paddock?.id ?? null}
						decisions={place.decisions}
						disabled={busy}
					/>
					{rest && (
						<PostpartumRestNotice
							females={rest.taken}
							restDays={rest.restDays}
							accepted={rest.accepted}
							onAcceptedChange={rest.setAccepted}
						/>
					)}
					<VerificationOutcome
						reading={reading}
						stale={place.stale}
					/>
				</Stack>
			</DialogContent>

			<Box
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
					variant="text"
					onClick={back}
					disabled={busy}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Volver
				</Button>
				<Button
					variant="contained"
					onClick={confirm}
					disabled={busy}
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
					{submitLabel}
				</Button>
			</Box>
		</Dialog>
	);
}
