import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import DetailDrawer from '@/components/detail-drawer/DetailDrawer';
import DrawerActions from '@/components/detail-drawer/DrawerActions';
import DrawerHero from '@/components/detail-drawer/DrawerHero';
import DrawerTabs from '@/components/detail-drawer/DrawerTabs';
import { Permission } from '@/core/access/permissions';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { useCan } from '@/features/access/useCan';
import { usePartner } from '@/features/partners/hooks/usePartners';
import { useOriginState } from '@/hooks/useBackUrl';
import { partnerKindLabel } from '../utils/partnerFormat';
import PartnerDrawerDetailsTab from './detail-drawer/PartnerDrawerDetailsTab';
import PartnerDrawerMovementsTab from './detail-drawer/PartnerDrawerMovementsTab';
import PartnerDrawerSummaryTab from './detail-drawer/PartnerDrawerSummaryTab';
import { partnerInitials, partnerReading } from './detail-drawer/partnerReading';
import { type PartnerOrderLine, usePartnerActivity } from './detail-drawer/usePartnerActivity';

type PartnerTab = 'summary' | 'details' | 'moves';

const MOVEMENTS_SHOWN = 10;

interface PartnerDetailDrawerProps {
	/** The chosen partner, as its list has it; null keeps the drawer closed. */
	partner: Partner | null;
	onClose: () => void;
	onEdit: (partner: Partner) => void;
	onEditRoles: (partner: Partner) => void;
	onAddFarm: (partnerId: number) => void;
}

/** The sheet of a customer or supplier over the list, with the pattern of the paddock's drawer. */
export default function PartnerDetailDrawer({
	partner: chosen,
	onClose,
	onEdit,
	onEditRoles,
	onAddFarm
}: PartnerDetailDrawerProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const can = useCan();
	const [tab, setTab] = useState<PartnerTab>('summary');
	// The last partner stays drawn while the drawer slides out.
	const [shown, setShown] = useState(chosen);

	if (chosen && chosen !== shown) setShown(chosen);

	const { data: fetched } = usePartner(chosen?.id);
	const partner = fetched && fetched.id === shown?.id ? fetched : shown;
	const activity = usePartnerActivity(partner);

	useEffect(() => setTab('summary'), [shown?.id]);

	if (!partner) return null;

	const open = (path: string) => navigate(path, { state: origin });
	const links = {
		onOpenDocument: (id: number) => open(`/fiscal-documents/${id}`),
		onOpenOrder: ({ kind, id }: PartnerOrderLine) =>
			open(`/${kind === 'entry' ? 'entry' : 'exit'}-orders?orderId=${id}`)
	};
	const canLoadDocument = partner.isSupplier() && can(Permission.PURCHASES_WRITE);

	return (
		<DetailDrawer
			open={chosen !== null}
			label={`Ficha de ${partner.name}`}
			onClose={onClose}
			hero={
				<DrawerHero
					mark={partnerInitials(partner)}
					title={partner.name}
					subtitle={partnerKindLabel(partner)}
					reading={partnerReading(partner, activity)}
					onClose={onClose}
				/>
			}
			tabs={
				<DrawerTabs<PartnerTab>
					value={tab}
					label={`Ficha de ${partner.name}`}
					tabs={[
						{ key: 'summary', label: 'Resumen' },
						{ key: 'details', label: 'Detalles' },
						{ key: 'moves', label: 'Movimientos' }
					]}
					onChange={setTab}
				/>
			}
			actions={
				<DrawerActions
					main={
						canLoadDocument
							? {
									label: 'Cargar comprobante',
									onClick: () => open(`/fiscal-documents/new?provider=${partner.id}`)
								}
							: null
					}
					openLabel="Ver ficha"
					onOpen={() => open(`/partners/${partner.id}`)}
					moreItems={[
						{
							label: 'Editar datos',
							icon: 'heroicons-outline:pencil-square',
							onSelect: () => onEdit(partner)
						},
						{ label: 'Cambiar roles', icon: 'heroicons-outline:tag', onSelect: () => onEditRoles(partner) },
						{
							label: 'Añadir establecimiento',
							icon: 'heroicons-outline:plus-circle',
							onSelect: () => onAddFarm(partner.id)
						}
					]}
				/>
			}
		>
			{tab === 'summary' && (
				<PartnerDrawerSummaryTab
					partner={partner}
					activity={activity}
					{...links}
				/>
			)}
			{tab === 'details' && (
				<PartnerDrawerDetailsTab
					partner={partner}
					onEdit={() => onEdit(partner)}
					onEditRoles={() => onEditRoles(partner)}
					onAddFarm={() => onAddFarm(partner.id)}
				/>
			)}
			{tab === 'moves' && (
				<PartnerDrawerMovementsTab
					activity={activity}
					limit={MOVEMENTS_SHOWN}
					{...links}
				/>
			)}
		</DetailDrawer>
	);
}
