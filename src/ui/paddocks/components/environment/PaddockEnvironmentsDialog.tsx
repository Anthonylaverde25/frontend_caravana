import { Alert, Box, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { PADDOCK_ENVIRONMENTS, shareOfPaddock } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import EnvironmentRow from './EnvironmentRow';
import { usePaddockEnvironmentsForm } from './usePaddockEnvironmentsForm';

interface PaddockEnvironmentsDialogProps {
	paddock: PaddockOccupancy;
	onClose: () => void;
}

/** «Ambiente»: the kinds of land the paddock has and, if known, the hectares each takes up. */
export default function PaddockEnvironmentsDialog({ paddock, onClose }: PaddockEnvironmentsDialogProps) {
	const form = usePaddockEnvironmentsForm(paddock, onClose);
	const declared = formatHa(paddock.areaHa);

	return (
		<CatalogDialogFrame
			open
			title={`Ambiente de ${paddock.name}`}
			onClose={onClose}
			onSubmit={form.submit}
			submitLabel="Guardar"
			pending={form.isPending}
			error={form.domain}
		>
			<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>¿Qué ambientes tiene el potrero?</Typography>
			<Typography sx={{ mt: 0.25, mb: 1, fontSize: '0.8125rem', color: 'text.secondary' }}>
				{`${declared ? `${declared} declaradas` : 'Sin superficie declarada'}. Marcá los que tenga y, si lo sabés, la superficie que ocupa cada uno.`}
			</Typography>
			<Box sx={{ borderTop: 1, borderColor: 'divider' }}>
				{PADDOCK_ENVIRONMENTS.map((code) => (
					<EnvironmentRow
						key={code}
						code={code}
						hectares={form.marked[code]}
						share={shareOfPaddock(form.hectaresOf(code), paddock.areaHa)}
						error={form.errors[code]}
						onToggle={(on) => form.toggle(code, on)}
						onHectares={(hectares) => form.setHectares(code, hectares)}
					/>
				))}
			</Box>
			{/* Always there, so the fields do not move under the cursor while they are filled in. */}
			<Box sx={{ mt: 2, minHeight: 38, display: 'flex', alignItems: 'center' }}>
				{form.balance && form.balance.unclassified > 0 && (
					<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
						{`${formatHa(String(form.balance.unclassified))} sin clasificar`}
					</Typography>
				)}
				{form.balance && form.balance.excess > 0 && (
					<Alert
						severity="warning"
						sx={{ flex: 1, fontSize: '0.8rem', py: 0 }}
					>
						{`Suman ${formatHa(String(form.balance.excess))} más que las ${declared} declaradas. Podés guardarlo igual.`}
					</Alert>
				)}
			</Box>
		</CatalogDialogFrame>
	);
}
