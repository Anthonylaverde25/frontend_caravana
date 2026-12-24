import { Button, CircularProgress, DialogActions, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface StartServiceFooterProps {
	isFirstStep: boolean;
	isLastStep: boolean;
	isAi: boolean;
	isPending: boolean;
	onBack: () => void;
	onCancel: () => void;
	onNext: () => void;
}

/** The action bar of "Iniciar servicio": back, cancel, and next or start (validated on click). */
export default function StartServiceFooter({
	isFirstStep,
	isLastStep,
	isAi,
	isPending,
	onBack,
	onCancel,
	onNext
}: StartServiceFooterProps) {
	return (
		<DialogActions sx={{ p: 2.5, borderTop: 1, borderColor: 'divider', justifyContent: 'space-between' }}>
			<Button
				variant="outlined"
				onClick={onBack}
				disabled={isFirstStep || isPending}
				sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
			>
				Atrás
			</Button>
			<Stack
				direction="row"
				spacing={1.5}
			>
				<Button
					variant="text"
					onClick={onCancel}
					disabled={isPending}
					sx={{ textTransform: 'none', fontWeight: 600 }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={onNext}
					disabled={isPending}
					sx={{
						textTransform: 'none',
						fontWeight: 600,
						borderRadius: '6px',
						bgcolor: isLastStep ? 'primary.main' : 'primary.main',
						'&:hover': { bgcolor: isLastStep ? 'primary.dark' : 'primary.dark' }
					}}
					startIcon={
						isPending ? (
							<CircularProgress
								size={16}
								color="inherit"
							/>
						) : isLastStep ? (
							<FuseSvgIcon size={18}>heroicons-outline:check-circle</FuseSvgIcon>
						) : undefined
					}
				>
					{isLastStep
						? isPending
							? 'Iniciando Servicio...'
							: isAi
								? 'Iniciar IA'
								: 'Iniciar Servicio'
						: 'Siguiente'}
				</Button>
			</Stack>
		</DialogActions>
	);
}
