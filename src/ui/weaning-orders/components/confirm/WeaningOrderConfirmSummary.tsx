import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';
import { WEANING_TYPE_LABELS } from '@/features/weaning-orders/types';
import type { WeaningOrderFormState } from '../../hooks/useWeaningOrderForm';
import type { DestinationActivity } from './useDestinationActivity';
import { activityGroupsOf } from './WeaningActivitySplit';
import WeaningConfirmConsequences, { Consequence } from './WeaningConfirmConsequences';

export { Consequence };

/** One declared destination and how many calves the order sends to it. */
export interface ConfirmDestinationLine {
	key: string;
	label: string;
	kind: 'existing' | 'new' | 'stay';
	count: number;
	/** The activity the batch lives in: each activity is an order of its own. */
	activity: DestinationActivity;
}

interface WeaningOrderConfirmSummaryProps {
	form: WeaningOrderFormState;
	males: number;
	females: number;
	rodeos: string[];
	destinations: ConfirmDestinationLine[];
	atChuteCount: number;
	weighedCount: number;
	sourceCode: string | null;
	remainingCount: number;
	categoryChanges: number;
}

const CATEGORY_TEXT = { KEEP: 'No cambia', DECLARED: 'Se declara ahora', AT_CHUTE: 'Se decide en la manga' } as const;

const formatDate = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '—');

export const Fact: React.FC<{ label: string; value: React.ReactNode; hint?: string }> = ({ label, value, hint }) => (
	<Box sx={{ minWidth: 0 }}>
		<Typography
			variant="caption"
			color="text.secondary"
			sx={{ fontWeight: 700, display: 'block' }}
		>
			{label}
		</Typography>
		<Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>{value}</Typography>
		{hint && (
			<Typography
				variant="caption"
				color="text.secondary"
			>
				{hint}
			</Typography>
		)}
	</Box>
);

/**
 * Read-only summary of the weaning order or registration in the confirmation modal.
 */
export const WeaningOrderConfirmSummary: React.FC<WeaningOrderConfirmSummaryProps> = ({
	form,
	males,
	females,
	rodeos,
	destinations,
	atChuteCount,
	weighedCount,
	sourceCode,
	remainingCount,
	categoryChanges
}) => {
	const { data: employees = [] } = useEmployeeOptions();
	const register = form.mode === 'register';
	const single = form.destinationMode === 'single';
	const groups = activityGroupsOf(destinations);

	const assigneeName =
		employees.find((e) => e.id === form.header.employeeId)?.name ??
		(form.header.responsable.trim() || 'Sin asignar');
	const completedByName = employees.find((e) => e.id === form.header.completedByEmployeeId)?.name ?? null;

	return (
		<Stack spacing={2.5}>
			<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}>
				<Fact
					label="Crías"
					value={`${form.calfIds.length} · ♂ ${males} · ♀ ${females}`}
					hint={rodeos.join(', ')}
				/>
				<Fact
					label={register ? 'Destetado el' : 'Fecha planificada'}
					value={formatDate(form.header.weaningDate)}
				/>
				<Fact
					label={register && sourceCode ? 'Completada por' : 'Responsable'}
					value={register && sourceCode ? (completedByName ?? 'Sin indicar') : assigneeName}
					hint={
						register && !sourceCode && completedByName
							? `Completada por: ${completedByName}`
							: undefined
					}
				/>
				<Fact
					label="Tipo de destete"
					value={
						form.header.weaningType
							? WEANING_TYPE_LABELS[form.header.weaningType]
							: register
								? 'Sin declarar'
								: 'Se marca en la manga'
					}
				/>
				<Fact
					label="Categoría"
					value={
						register
							? categoryChanges === 0
								? 'No cambia'
								: `${categoryChanges} cría(s) cambian`
							: CATEGORY_TEXT[form.categoryMode]
					}
				/>
				<Fact
					label="Destino"
					value={single ? (destinations[0]?.label ?? '—') : 'Un lote por cría'}
					hint={
						groups.length > 0 ? `Actividad: ${groups.map((g) => g.activity.name).join(' y ')}` : undefined
					}
				/>
			</Box>

			{!single && (
				<Box>
					<Typography
						variant="caption"
						color="text.secondary"
						sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}
					>
						Reparto de las crías
					</Typography>
					<Stack
						direction="row"
						spacing={1}
						flexWrap="wrap"
						useFlexGap
					>
						{destinations.map((d) => (
							<Chip
								key={d.key}
								size="small"
								label={`${d.label} · ${d.count}`}
								sx={{ fontWeight: 600 }}
							/>
						))}
						{atChuteCount > 0 && (
							<Chip
								size="small"
								variant="outlined"
								label={`Se decide en la manga · ${atChuteCount}`}
							/>
						)}
					</Stack>
				</Box>
			)}

			<WeaningConfirmConsequences
				form={form}
				destinations={destinations}
				atChuteCount={atChuteCount}
				weighedCount={weighedCount}
				sourceCode={sourceCode}
				remainingCount={remainingCount}
			/>

			{form.header.observations.trim() && (
				<Typography
					variant="body2"
					color="text.secondary"
				>
					{form.header.observations.trim()}
				</Typography>
			)}
		</Stack>
	);
};

export default WeaningOrderConfirmSummary;
