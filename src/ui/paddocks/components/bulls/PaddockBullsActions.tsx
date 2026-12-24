import { useMemo } from 'react';
import { Divider, ListItemIcon, ListItemText, ListSubheader, Menu, MenuItem } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { firstServedBatchId, type ServiceOrder, useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import RetireServiceBullDialog from '@/ui/gestation/components/dialogs/RetireServiceBullDialog';
import CloseServiceOrderDialog from '@/ui/gestation/components/dialogs/CloseServiceOrderDialog';

/** What the user chose: take one bull out (an eventuality) or end the order's service. */
export type PaddockBullsAction = { kind: 'retire'; orderId: number; bullId: number } | { kind: 'end'; orderId: number };

interface PaddockBullsActionsProps {
	orders: { orderId: number; code: string }[];
	anchor: HTMLElement | null;
	onCloseMenu: () => void;
	action: PaddockBullsAction | null;
	onAction: (action: PaddockBullsAction | null) => void;
}

/**
 * The bulls menu of a paddock, grouped by order, and the dialogs it opens. «Sacar» takes one bull
 * out without a replacement and the service goes on; «Terminar el servicio» withdraws the whole
 * torada (in a juntada it asks what happens with the order's females).
 */
export default function PaddockBullsActions({ orders, anchor, onCloseMenu, action, onAction }: PaddockBullsActionsProps) {
	const { activeCompanyId } = useCompany();
	const { data: serviceOrders = [] } = useServiceOrders();
	const { data: caravans = [] } = useCaravans(activeCompanyId);
	const { data: batches = [] } = useBatches();
	const tagOf = useMemo(() => new Map(caravans.map((c) => [c.id, c.identification])), [caravans]);

	const byId = (id: number): ServiceOrder | undefined => serviceOrders.find((o) => o.id === id);
	const activeBulls = (order: ServiceOrder | undefined) =>
		(order?.male_details ?? []).filter((m) => m.status === 'ACTIVE').map((m) => ({ id: m.male_caravan_id, identification: tagOf.get(m.male_caravan_id) ?? `#${m.male_caravan_id}` }));

	const current = action ? byId(action.orderId) : undefined;
	const retiring = action?.kind === 'retire' ? activeBulls(current).find((b) => b.id === action.bullId) ?? null : null;

	return (
		<>
			<Menu anchorEl={anchor} open={anchor !== null} onClose={onCloseMenu} slotProps={{ paper: { sx: { minWidth: 260 } } }}>
				{orders.flatMap(({ orderId, code }, index) => {
					const bulls = activeBulls(byId(orderId));
					return [
						index > 0 ? <Divider key={`d-${orderId}`} /> : null,
						<ListSubheader key={`h-${orderId}`} sx={{ lineHeight: '32px', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
							{code}
						</ListSubheader>,
						...bulls.map((bull) => (
							<MenuItem key={`r-${bull.id}`} dense onClick={() => onAction({ kind: 'retire', orderId, bullId: bull.id })}>
								<ListItemIcon>
									<FuseSvgIcon size={16}>heroicons-outline:arrow-right-start-on-rectangle</FuseSvgIcon>
								</ListItemIcon>
								<ListItemText primary={`Sacar ${bull.identification}`} secondary="Por una novedad, sin reemplazo" />
							</MenuItem>
						)),
						<MenuItem key={`e-${orderId}`} dense onClick={() => onAction({ kind: 'end', orderId })}>
							<ListItemIcon>
								<FuseSvgIcon size={16} color="error">lucide:flag</FuseSvgIcon>
							</ListItemIcon>
							<ListItemText primary="Terminar el servicio" secondary="Retirar toda la torada" />
						</MenuItem>
					];
				})}
			</Menu>

			{action?.kind === 'retire' && current && (
				<RetireServiceBullDialog open onClose={() => onAction(null)} bull={retiring} order={current} batches={batches} onSuccess={() => onAction(null)} />
			)}
			{action?.kind === 'end' && current && (
				<CloseServiceOrderDialog
					open
					onClose={() => onAction(null)}
					order={current}
					batch={batches.find((b) => b.id === firstServedBatchId(current)) ?? null}
					batches={batches}
					caravans={caravans}
					onSuccess={() => onAction(null)}
				/>
			)}
		</>
	);
}
