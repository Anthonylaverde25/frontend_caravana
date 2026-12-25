import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';
import { DrawerList, DrawerRow } from '@/components/detail-drawer/DrawerList';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import { PARTNER_ROLE_LABELS, sortRoles } from '@/core/partners/domain/entities/PartnerRole';
import { formatCuit } from '@/core/shared/domain/cuit';
import { EMPTY_PARTNER_VALUE, farmLocationLabel, formatPartnerDate } from '../../utils/partnerFormat';

interface PartnerDrawerDetailsTabProps {
	partner: Partner;
	onEdit?: () => void;
	onEditRoles?: () => void;
	onAddFarm?: () => void;
}

const joined = (parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ') || undefined;

/** What the partner is: its fiscal identity, what it does with the company, its people and its farms. */
export default function PartnerDrawerDetailsTab({
	partner,
	onEdit,
	onEditRoles,
	onAddFarm
}: PartnerDrawerDetailsTabProps) {
	const { contacts, farms = [] } = partner;
	const roles = sortRoles(partner.roles).map((role) => PARTNER_ROLE_LABELS[role]);

	return (
		<>
			<DrawerFact
				icon="heroicons-outline:identification"
				label="CUIT"
				value={formatCuit(partner.cuit)}
			/>
			{partner.commercial_name && (
				<DrawerFact
					icon="heroicons-outline:building-storefront"
					label="Nombre comercial"
					value={partner.commercial_name}
				/>
			)}
			<DrawerFact
				icon="heroicons-outline:tag"
				label="Relación"
				value={roles.join(', ') || 'Sin definir'}
				detail={partner.created_at ? `Desde el ${formatPartnerDate(partner.created_at)}` : undefined}
				action={
					onEditRoles && (
						<DrawerAction
							label="Cambiar roles"
							text="Cambiar"
							onClick={onEditRoles}
						/>
					)
				}
			/>
			<DrawerList
				title="Personas de contacto"
				empty={contacts.length === 0 ? 'Ninguna cargada.' : undefined}
			>
				{contacts.map((contact) => (
					<DrawerRow
						key={contact.id}
						name={contact.name}
						detail={joined([contact.is_default ? 'Predeterminado' : null, contact.position, contact.email])}
						value={contact.phone}
					/>
				))}
			</DrawerList>
			{onEdit && (
				<DrawerAction
					label="Gestionar contactos"
					text="Gestionar contactos"
					edge="start"
					onClick={onEdit}
				/>
			)}
			<DrawerList
				title="Establecimientos"
				unit={farms.length > 0 ? 'RENSPA' : undefined}
				empty={farms.length === 0 ? 'Ninguno cargado.' : undefined}
			>
				{farms.map((farm) => (
					<DrawerRow
						key={farm.id ?? farm.name}
						name={farm.name}
						detail={joined([farmLocationLabel(farm), farm.is_active === false ? 'Inactivo' : null])}
						value={farm.renspa || EMPTY_PARTNER_VALUE}
					/>
				))}
			</DrawerList>
			{onAddFarm && (
				<DrawerAction
					label="Añadir establecimiento"
					text="Añadir establecimiento"
					edge="start"
					onClick={onAddFarm}
				/>
			)}
		</>
	);
}
