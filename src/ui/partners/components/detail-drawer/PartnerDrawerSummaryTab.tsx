import type { ReactNode } from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { formatCuit } from '@/core/shared/domain/cuit';
import { formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { EMPTY_PARTNER_VALUE, formatPartnerDate } from '../../utils/partnerFormat';

interface PartnerDrawerSummaryTabProps {
	partner: Partner;
	fiscalCount: number;
	fiscalTotal: string | null;
	ordersCount: number;
	onSwitchTab: (tab: 'contacts' | 'farms' | 'activity') => void;
}

function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
	return (
		<Box sx={{ px: 1.75, py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.25, minWidth: 0 }}>
			<Typography variant="caption" sx={{ color: 'text.secondary' }}>
				{label}
			</Typography>
			<Typography sx={{ fontSize: 'title', fontWeight: 600 }}>{value}</Typography>
			<Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
				{detail}
			</Typography>
		</Box>
	);
}

function Field({
	label,
	children,
	wide = false,
	mono = false
}: {
	label: string;
	children: ReactNode;
	wide?: boolean;
	mono?: boolean;
}) {
	return (
		<Box sx={{ gridColumn: wide ? '1 / -1' : undefined, minWidth: 0 }}>
			<Typography component="dt" variant="caption" sx={{ color: 'text.secondary' }}>
				{label}
			</Typography>
			<Typography
				component="dd"
				sx={{ m: 0, fontSize: 'support', fontWeight: 600, fontFamily: mono ? 'monospace' : undefined }}
			>
				{children}
			</Typography>
		</Box>
	);
}

const SectionTitle = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
	<Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
		<Typography component="h3" sx={{ fontSize: 'support', fontWeight: 600 }}>
			{children}
		</Typography>
		{action}
	</Stack>
);

const inlineLinkSx = { p: 0, minWidth: 0, fontSize: 'min', fontWeight: 600, textTransform: 'none' } as const;

/** KPI strip, general fiscal identity and default contact in the partner drawer. */
export default function PartnerDrawerSummaryTab({
	partner,
	fiscalCount,
	fiscalTotal,
	ordersCount,
	onSwitchTab
}: PartnerDrawerSummaryTabProps) {
	const farmsCount = partner.farms?.length ?? 0;
	const contact = partner.default_contact;

	return (
		<Stack spacing={2.75}>
			<Paper
				variant="outlined"
				sx={{
					display: 'grid',
					gridTemplateColumns: 'repeat(3, 1fr)',
					borderRadius: '8px',
					'& > *:not(:last-child)': { borderRight: 1, borderColor: 'divider' }
				}}
			>
				<Kpi
					label="Comprobantes"
					value={String(fiscalCount)}
					detail={fiscalTotal && fiscalCount > 0 ? formatMoney(fiscalTotal) : 'registrados'}
				/>
				<Kpi
					label="Órdenes"
					value={String(ordersCount)}
					detail="hacienda"
				/>
				<Kpi
					label="Establecimientos"
					value={String(farmsCount)}
					detail={farmsCount === 1 ? 'campo registrado' : 'campos registrados'}
				/>
			</Paper>

			<Box component="section" aria-label="Datos">
				<SectionTitle>Datos fiscales e identidad</SectionTitle>
				<Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 16px' }}>
					<Field label="Razón social" wide>
						{partner.name}
					</Field>
					<Field label="Nombre comercial">{partner.commercial_name || 'No aplica'}</Field>
					<Field label="CUIT" mono>
						{formatCuit(partner.cuit)}
					</Field>
					<Field label="Ubicación">{partner.location || EMPTY_PARTNER_VALUE}</Field>
					<Field label="Fecha de alta">{formatPartnerDate(partner.created_at)}</Field>
				</Box>
			</Box>

			<Box component="section" aria-label="Contacto predeterminado">
				<SectionTitle
					action={
						<Button variant="text" size="small" onClick={() => onSwitchTab('contacts')} sx={inlineLinkSx}>
							Ver todos ({partner.contacts.length})
						</Button>
					}
				>
					Contacto predeterminado
				</SectionTitle>
				{contact ? (
					<Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 16px' }}>
						<Field label="Nombre">{contact.name}</Field>
						<Field label="Cargo">{contact.position || EMPTY_PARTNER_VALUE}</Field>
						<Field label="Teléfono" mono>
							{contact.phone}
						</Field>
						<Field label="Email">{contact.email || EMPTY_PARTNER_VALUE}</Field>
					</Box>
				) : (
					<Typography variant="body2" color="text.secondary">
						Todavía no tiene personas de contacto registradas.
					</Typography>
				)}
			</Box>

			{farmsCount > 0 && (
				<Box component="section" aria-label="Establecimientos">
					<SectionTitle
						action={
							<Button variant="text" size="small" onClick={() => onSwitchTab('farms')} sx={inlineLinkSx}>
								Ver todos ({farmsCount})
							</Button>
						}
					>
						Establecimientos recientes
					</SectionTitle>
					<Stack spacing={0.75}>
						{(partner.farms ?? []).slice(0, 3).map((farm: any) => (
							<Box
								key={farm.id ?? farm.name}
								sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5, borderBottom: 1, borderColor: 'divider' }}
							>
								<Box sx={{ minWidth: 0 }}>
									<Typography sx={{ fontSize: 'support', fontWeight: 600 }} noWrap>
										{farm.name}
									</Typography>
									<Typography variant="caption" color="text.secondary" noWrap>
										{farm.location || EMPTY_PARTNER_VALUE}
									</Typography>
								</Box>
								<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontSize: 'support', fontWeight: 600, color: farm.renspa ? 'primary.main' : 'text.disabled', ml: 1.5 }}>
									{farm.renspa || EMPTY_PARTNER_VALUE}
								</Typography>
							</Box>
						))}
					</Stack>
				</Box>
			)}
		</Stack>
	);
}

