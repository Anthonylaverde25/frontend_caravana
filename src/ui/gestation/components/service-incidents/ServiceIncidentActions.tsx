import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import type { ServiceIncident } from '@/features/gestation/hooks/useServiceIncidents';
import BullsSeparatedForm from './BullsSeparatedForm';
import SetAsideBatchField from '../service-place/SetAsideBatchField';
import RegisterServiceFromIncidentDialog from './RegisterServiceFromIncidentDialog';
import { useIncidentActions } from './useIncidentActions';

interface ServiceIncidentActionsProps {
	incident: ServiceIncident;
	/** The order on screen: «Ver orden» is not offered for it. */
	currentOrderId?: number | null;
}

const buttonSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px' } as const;

/** The buttons of an open incident and the field each one needs before it goes. */
export default function ServiceIncidentActions({ incident, currentOrderId = null }: ServiceIncidentActionsProps) {
	const navigate = useNavigate();
	const a = useIncidentActions(incident);
	const [registering, setRegistering] = useState(false);
	const has = (action: string) => incident.actions.includes(action as never);
	// Two services together point at each other: «Ver orden» opens the other one.
	const otherOrderId = Number(incident.metadata?.other_order_id) || null;
	const orderToShow = otherOrderId ?? incident.service_order_id;
	const showsOrder = has('VIEW_ORDER') && orderToShow !== null && orderToShow !== currentOrderId;

	return (
		<Box sx={{ mt: 1 }}>
			{a.step === null && (
				<Stack
					direction="row"
					flexWrap="wrap"
					gap={1}
				>
					{has('SET_ASIDE') && (
						<Button
							size="small"
							variant="outlined"
							sx={buttonSx}
							onClick={() => a.open('SET_ASIDE')}
						>
							Apartarlas
						</Button>
					)}
					{has('REGISTER_SERVICE') && (
						<Button
							size="small"
							variant="outlined"
							sx={buttonSx}
							onClick={() => setRegistering(true)}
						>
							Registrar como servicio
						</Button>
					)}
					{has('ALREADY_SEPARATED') && (
						<Button
							size="small"
							variant="text"
							sx={buttonSx}
							onClick={() => a.open('NOTE')}
						>
							Ya se separaron
						</Button>
					)}
					{has('BULLS_SEPARATED') && (
						<Button
							size="small"
							variant="outlined"
							sx={buttonSx}
							onClick={() => a.open('SEPARATED')}
						>
							Ya los separé
						</Button>
					)}
					{showsOrder && (
						<Button
							size="small"
							variant="text"
							sx={buttonSx}
							onClick={() =>
								navigate(`/gestation/services/conventional?orderId=${orderToShow}`)
							}
						>
							Ver orden
						</Button>
					)}
					{incident.service_order_id !== null && (
						<Button
							size="small"
							variant="text"
							sx={buttonSx}
							onClick={() => a.open('NOTE')}
						>
							Resolver
						</Button>
					)}
				</Stack>
			)}

			{a.step === 'SET_ASIDE' && (
				<Stack
					direction="row"
					spacing={1}
					alignItems="flex-start"
				>
					<SetAsideBatchField
						value={a.destination?.id ?? null}
						label={a.destination?.name ?? null}
						excludeIds={[]}
						subtitle="Hembras que no van al servicio"
						onPick={(id, name) => a.setDestination({ id, name })}
					/>
					<Button
						size="small"
						variant="contained"
						disabled={a.isPending}
						sx={buttonSx}
						onClick={a.confirmSetAside}
					>
						Apartar
					</Button>
					<Button
						size="small"
						variant="text"
						sx={buttonSx}
						onClick={() => a.open(null)}
					>
						Cancelar
					</Button>
				</Stack>
			)}

			{a.step === 'SEPARATED' && (
				<BullsSeparatedForm
					incident={incident}
					onClose={() => a.open(null)}
				/>
			)}

			{a.step === 'NOTE' && (
				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
				>
					<TextField
						size="small"
						variant="filled"
						hiddenLabel
						placeholder={has('ALREADY_SEPARATED') ? 'Cuándo y cómo se separaron' : 'Cómo se resolvió'}
						value={a.note}
						onChange={(e) => a.setNote(e.target.value)}
						sx={{ bgcolor: 'action.hover', flex: 1 }}
					/>
					<Button
						size="small"
						variant="contained"
						disabled={a.isPending}
						sx={buttonSx}
						onClick={a.confirmNote}
					>
						Guardar
					</Button>
					<Button
						size="small"
						variant="text"
						sx={buttonSx}
						onClick={() => a.open(null)}
					>
						Cancelar
					</Button>
				</Stack>
			)}

			{a.error && (
				<Typography
					variant="caption"
					sx={{ display: 'block', mt: 0.5, color: 'error.main' }}
				>
					{a.error}
				</Typography>
			)}
			<RegisterServiceFromIncidentDialog
				incident={registering ? incident : null}
				onClose={() => setRegistering(false)}
			/>
		</Box>
	);
}
