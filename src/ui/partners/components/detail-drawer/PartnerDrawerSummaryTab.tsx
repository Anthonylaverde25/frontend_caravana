import { Box } from '@mui/material';
import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import PartnerDrawerMovementsTab, { type PartnerMovementLinks } from './PartnerDrawerMovementsTab';
import type { PartnerActivity } from './usePartnerActivity';

const SHOWN = 3;

interface PartnerDrawerSummaryTabProps extends PartnerMovementLinks {
	partner: Partner;
	activity: PartnerActivity;
}

/** The partner today: the last things done with it, who to call and where it is. */
export default function PartnerDrawerSummaryTab({ partner, activity, ...links }: PartnerDrawerSummaryTabProps) {
	const contact = partner.default_contact;
	const farms = partner.farms ?? [];

	return (
		<>
			<PartnerDrawerMovementsTab
				activity={activity}
				limit={SHOWN}
				withShare
				{...links}
			/>
			<Box sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
				<DrawerFact
					icon="heroicons-outline:phone"
					accent={Boolean(contact?.phone)}
					label="Contacto"
					value={contact?.name ?? 'Sin cargar'}
					detail={[contact?.phone, contact?.email].filter(Boolean).join(' · ') || undefined}
					action={
						contact?.phone && (
							<DrawerAction
								label={`Llamar a ${contact.name}`}
								text="Llamar"
								href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
							/>
						)
					}
				/>
				{farms.length > 0 && (
					<DrawerFact
						icon="heroicons-outline:home-modern"
						label="Establecimientos"
						value={farms.length === 1 ? farms[0].name : `${farms.length} cargados`}
						detail={farms.length === 1 ? undefined : farms.map((farm) => farm.name).join(', ')}
					/>
				)}
				{partner.location && (
					<DrawerFact
						icon="heroicons-outline:map-pin"
						label="Ubicación"
						value={partner.location}
					/>
				)}
			</Box>
		</>
	);
}
