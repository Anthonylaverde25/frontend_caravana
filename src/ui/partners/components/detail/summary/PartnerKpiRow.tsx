import { Box, Typography } from '@mui/material';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { EMPTY_PARTNER_VALUE } from '../../../utils/partnerFormat';

interface PartnerKpiRowProps {
	partner: Partner;
	fiscalCount: number;
	fiscalTotal: string | null;
	entryOrdersCount: number;
	entryHeadsCount: number;
	exitOrdersCount: number;
	exitHeadsCount: number;
}

/**
 * The figures a partner is read by, in a row split by hairlines (mirrors HerdBatchKpiRow).
 */
export default function PartnerKpiRow({
	partner,
	fiscalCount,
	fiscalTotal,
	entryOrdersCount,
	entryHeadsCount,
	exitOrdersCount,
	exitHeadsCount
}: PartnerKpiRowProps) {
	const farmsCount = partner.farms?.length ?? 0;
	const activeFarms = (partner.farms ?? []).filter((f: any) => f.is_active !== false).length;

	const figures = [
		...(partner.isSupplier() || fiscalCount > 0
			? [
					{
						label: 'Comprobantes',
						value: String(fiscalCount),
						hint: fiscalTotal && fiscalCount > 0 ? formatMoney(fiscalTotal) : 'registrados'
					}
				]
			: []),
		...(partner.hasRole('SUPPLIER_LIVESTOCK') || entryOrdersCount > 0
			? [
					{
						label: 'Compras de hacienda',
						value: String(entryOrdersCount),
						hint: `${entryHeadsCount} ${entryHeadsCount === 1 ? 'cabeza' : 'cabezas'}`
					}
				]
			: []),
		...(partner.hasRole('CUSTOMER_LIVESTOCK') || exitOrdersCount > 0
			? [
					{
						label: 'Ventas de hacienda',
						value: String(exitOrdersCount),
						hint: `${exitHeadsCount} ${exitHeadsCount === 1 ? 'cabeza' : 'cabezas'}`
					}
				]
			: []),
		{
			label: 'Establecimientos',
			value: String(farmsCount),
			hint: farmsCount > 0 ? `${activeFarms} ${activeFarms === 1 ? 'activo' : 'activos'}` : EMPTY_PARTNER_VALUE
		},
		{
			label: 'Contactos',
			value: String(partner.contacts.length),
			hint: partner.default_contact?.name ?? 'Sin contacto'
		}
	];

	return (
		<Box sx={{ px: { xs: 2.5, md: 3.5 }, py: 3 }}>
			<Box sx={{ overflow: 'hidden' }}>
				<Box
					component="dl"
					sx={{
						m: 0,
						ml: '-25px',
						display: 'grid',
						gridTemplateColumns: 'repeat(auto-fit, minmax(min(170px, 100%), 1fr))',
						rowGap: 2.5
					}}
				>
					{figures.map((figure) => (
						<Box key={figure.label} sx={{ pl: 3, borderLeft: 1, borderColor: 'divider', minWidth: 0 }}>
							<Typography component="dt" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
								{figure.label}
							</Typography>
							<Typography
								component="dd"
								sx={{
									m: 0,
									mt: 0.25,
									fontSize: '1.75rem',
									lineHeight: 1.2,
									fontWeight: 600,
									letterSpacing: '-0.02em'
								}}
							>
								{figure.value}
							</Typography>
							<Typography component="dd" sx={{ m: 0, mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }} noWrap>
								{figure.hint}
							</Typography>
						</Box>
					))}
				</Box>
			</Box>
		</Box>
	);
}

