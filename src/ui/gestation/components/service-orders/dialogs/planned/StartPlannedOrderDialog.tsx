import { Alert, Box, Button, Dialog, Divider, IconButton, Stack, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { ServiceOrderRejectedError } from '@/core/service-orders/domain/errors/ServiceOrderErrors';
import { todayLocal } from '@/core/service-orders/domain/rules/orderSheetDates';
import { useStartPlannedServiceOrder } from '@/features/gestation/hooks/useServiceOrderIssuance';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import PlanDifferencesPanel from '@/ui/gestation/components/service-place/PlanDifferencesPanel';
import ServicePlaceSection from '@/ui/gestation/components/service-place/ServicePlaceSection';
import ServiceVerificationDialog from '@/ui/gestation/components/service-verification/ServiceVerificationDialog';
import { useServiceVerification } from '@/ui/gestation/components/service-verification/useServiceVerification';
import EarlyStartEndQuestion from './EarlyStartEndQuestion';
import { usePlannedStart } from './usePlannedStart';

interface StartPlannedOrderDialogProps {
	order: ServiceOrder;
	open: boolean;
	onClose: () => void;
}

/**
 * "Iniciar" a planned order on the day it really starts: its rules apply again on that day. A natural
 * service shows what changed since the plan (P8) and reviews its place (P12) before the bulls go out.
 */
export default function StartPlannedOrderDialog({ order, open, onClose }: StartPlannedOrderDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const start = useStartPlannedServiceOrder();
	const p = usePlannedStart(order, open);
	const { startDate, setStartDate } = p;
	const isAi = order.service_method === 'AI';

	const submit = async () => {
		try {
			const warnings = await start.mutateAsync({ id: order.id, payload: p.payload() });
			enqueueSnackbar(`Orden ${order.code} iniciada`, { variant: 'success' });
			warnings.forEach((warning) => enqueueSnackbar(warning, { variant: 'warning' }));
			onClose();
		} catch (error) {
			if (!(error instanceof ServiceOrderRejectedError)) throw error;

			verification.takeServerErrors(error.fieldErrors);
			enqueueSnackbar(error.reason ?? 'No se pudo iniciar la orden.', { variant: 'error' });
		}
	};
	const verification = useServiceVerification({ place: p.place, submit: () => void submit() });

	const handleStart = () => {
		const missing = p.validate();

		if (missing) enqueueSnackbar(missing, { variant: 'warning' });
		else if (p.reviewsPlace) verification.start();
		else void submit();
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth={p.reviewsPlace ? 'md' : 'sm'}
			fullWidth
			onClick={(event) => event.stopPropagation()}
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
					sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}
				>
					Iniciar {order.code}
				</Typography>
				<IconButton
					size="small"
					onClick={onClose}
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<Stack
				spacing={2}
				sx={{ p: 3 }}
			>
				<Alert
					severity="info"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					{isAi
						? 'Se vuelven a controlar los vientres y queda lista para cargar inseminaciones.'
						: 'Se vuelven a controlar lote, toros, vientres y el lugar donde salen los toros.'}
				</Alert>
				<TextField
					fullWidth
					variant="filled"
					type="date"
					label="Fecha real de inicio"
					value={startDate}
					onChange={(e) => setStartDate(e.target.value)}
					InputLabelProps={{ shrink: true }}
					inputProps={{ max: todayLocal() }}
					sx={{ bgcolor: 'action.hover' }}
				/>
				{p.early && (
					<EarlyStartEndQuestion
						early={p.early}
						answer={p.endAnswer}
						onAnswer={p.answerEnd}
						error={p.endError}
					/>
				)}
				{p.reviewsPlace && (
					<>
						<Divider />
						{p.blockers.map((b) => (
							<Alert
								key={b.message}
								severity="error"
								sx={{ fontSize: 'support', py: 0.5 }}
							>
								{b.message}
							</Alert>
						))}
						<PlanDifferencesPanel
							differences={p.differences}
							place={p.place.place}
							onChoosePlace={p.place.choose}
							maleIds={p.maleIds}
							bullAnswers={p.bullAnswers}
							onBullAnswer={p.answerBull}
							bullOptions={p.bullOptions}
							errors={p.differenceErrors}
							notices={p.pendingTacto.map((w) => w.message)}
							stopped={p.blockers.length > 0}
							startsEarly={!!p.early}
						/>
						<ServicePlaceSection step={p.place} hideChoice={!!p.movedPaddock} />
					</>
				)}
			</Stack>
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
					onClick={onClose}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={handleStart}
					disabled={start.isPending}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 600,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					Iniciar
				</Button>
			</Box>
			<ServiceVerificationDialog
				verification={verification}
				submitLabel={`Iniciar ${order.code}`}
				busy={start.isPending}
			/>
		</Dialog>
	);
}
