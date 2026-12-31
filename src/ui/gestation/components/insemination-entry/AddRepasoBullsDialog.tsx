import { useMemo, useState } from 'react';
import {
	Alert,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	IconButton,
	Stack,
	TextField,
	Typography,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { formatRiskSeverityLabel } from '@/core/service-orders/domain/rules/orderMatings';
import { busyBullProblem } from '@/core/service-orders/domain/rules/bullAvailability';
import { useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useMatingSimulation } from '@/features/genetics/hooks';
import { useAddRepasoBulls } from '@/features/gestation/hooks/useInseminations';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { StartBatchSiresStep } from '@/ui/batches/components/dialogs/start-service/StartBatchSiresStep';
import { todayIso } from '../../utils/reproductiveVerdict';

interface AddRepasoBullsDialogProps {
	order: ServiceOrder;
	onClose: () => void;
}

/**
 * "Agregar toros de repaso" (P3, IA10): evaluates inbreeding risk of selected repaso bulls
 * against the active females of the AI order via G1 `/api/genetics/mating-simulation`.
 */
export default function AddRepasoBullsDialog({ order, onClose }: AddRepasoBullsDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { activeCompanyId } = useCompany();
	const { data: caravans = [] } = useCaravans(activeCompanyId, 'all');
	const mutation = useAddRepasoBulls();
	const [selected, setSelected] = useState<number[]>([]);
	const [search, setSearch] = useState('');
	const [joinedAt, setJoinedAt] = useState(todayIso());

	const { data: busyBulls } = useBusyBulls(true, joinedAt);

	const males = useMemo(
		() => caravans.filter((c) => (c.sex === 'M' || (c.sex as string) === 'MACHO') && isBreedingCandidate(c)),
		[caravans]
	);

	const activeFemaleIds = useMemo(() => {
		if (order.female_exposures && order.female_exposures.length > 0) {
			return order.female_exposures
				.filter((e) => e.reproductive_status !== 'EXITED')
				.map((e) => e.female_caravan_id);
		}
		return order.female_caravan_ids;
	}, [order.female_exposures, order.female_caravan_ids]);

	const { data: sim, isFetching: loadingInbreeding } = useMatingSimulation(
		{ bull_ids: selected, female_ids: activeFemaleIds },
		selected.length > 0 && activeFemaleIds.length > 0
	);

	const confirm = () => {
		const problem =
			selected.length === 0 ? 'Seleccioná al menos un toro de repaso.' : busyBullProblem(selected, busyBulls);

		if (problem) {
			enqueueSnackbar(problem, { variant: 'warning' });
			return;
		}
		mutation.mutate(
			{ orderId: order.id, maleCaravanIds: selected, joinedAt },
			{
				onSuccess: () => {
					enqueueSnackbar(`${selected.length} toro(s) de repaso ingresaron al lote.`, { variant: 'success' });
					onClose();
				},
				onError: (error: any) =>
					enqueueSnackbar(error?.response?.data?.message ?? 'No se pudieron agregar los toros.', { variant: 'error' }),
			}
		);
	};

	const riskyPairs = sim?.risky_pairs ?? [];

	return (
		<Dialog open onClose={onClose} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}>
			<DialogTitle sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
				<Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600 }}>
					Agregar toros de repaso · {order.code}
				</Typography>
				<IconButton onClick={onClose} sx={{ color: 'primary.main' }}>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</DialogTitle>
			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2} sx={{ pt: 2.5 }}>
					<TextField
						label="Fecha de ingreso al lote"
						type="date"
						variant="filled"
						value={joinedAt}
						onChange={(e) => setJoinedAt(e.target.value)}
						InputLabelProps={{ shrink: true }}
						InputProps={{ sx: { bgcolor: 'action.hover' } }}
						sx={{ maxWidth: 260 }}
					/>

					{loadingInbreeding && (
						<Alert severity="info" icon={<CircularProgress size={16} />} sx={{ fontSize: 'support', py: 0.5, borderRadius: '6px' }}>
							Verificando riesgo de consanguinidad con los {activeFemaleIds.length} vientres de la orden...
						</Alert>
					)}

					{!loadingInbreeding && riskyPairs.length > 0 && (
						<Alert severity="warning" sx={{ fontSize: 'support', py: 0.5, borderRadius: '6px' }}>
							<Typography variant="body2" sx={{ fontSize: 'support', fontWeight: 600 }}>
								{riskyPairs.length} cruce(s) con riesgo de consanguinidad detectado(s)
							</Typography>
							<Stack sx={{ my: 0.5 }}>
								{riskyPairs.slice(0, 5).map((pair) => (
									<span key={`${pair.bull_id}-${pair.female_id}`}>
										{pair.female_label} × {pair.bull_label} · Fx {pair.f ?? '—'}% ({formatRiskSeverityLabel(pair.risk)})
									</span>
								))}
								{riskyPairs.length > 5 && <span>y {riskyPairs.length - 5} más.</span>}
							</Stack>
							Podés continuar si asumís el riesgo o elegir otro reproductor de repaso.
						</Alert>
					)}

					<StartBatchSiresStep
						availableMales={males}
						selectedMaleIds={selected}
						setSelectedMaleIds={setSelected}
						femaleCount={activeFemaleIds.length}
						maleSearch={search}
						setMaleSearch={setSearch}
						onDay={joinedAt}
					/>
				</Stack>
			</DialogContent>
			<DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between' }}>
				<Button variant="text" onClick={onClose} sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={confirm}
					disabled={mutation.isPending}
					sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}
				>
					Agregar al lote
				</Button>
			</DialogActions>
		</Dialog>
	);
}
