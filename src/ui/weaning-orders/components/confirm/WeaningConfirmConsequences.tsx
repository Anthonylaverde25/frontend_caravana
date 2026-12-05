import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { WeaningOrderFormState } from '../../hooks/useWeaningOrderForm';
import { activityGroupsOf, WeaningActivitySplit } from './WeaningActivitySplit';
import type { ConfirmDestinationLine } from './WeaningOrderConfirmSummary';

interface WeaningConfirmConsequencesProps {
	form: WeaningOrderFormState;
	destinations: ConfirmDestinationLine[];
	atChuteCount: number;
	weighedCount: number;
	sourceCode: string | null;
	remainingCount: number;
}

const formatDate = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '—');

export const Consequence: React.FC<{ icon: string; children: React.ReactNode }> = ({ icon, children }) => (
	<Stack
		direction="row"
		spacing={1}
		alignItems="flex-start"
	>
		<Box sx={{ color: 'primary.main', display: 'flex', mt: '2px' }}>
			<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>
		</Box>
		<Typography variant="body2">{children}</Typography>
	</Stack>
);

/**
 * Bullet list of operational consequences ("Qué va a pasar") for the weaning confirmation modal.
 */
export const WeaningConfirmConsequences: React.FC<WeaningConfirmConsequencesProps> = ({
	form,
	destinations,
	atChuteCount,
	weighedCount,
	sourceCode,
	remainingCount
}) => {
	const register = form.mode === 'register';
	const unweighed = form.calfIds.length - weighedCount;
	const undeclared = form.calfIds.filter(
		(id) => !(form.calves[id]?.weight ?? '').trim() && !form.calves[id]?.notWeighed
	).length;
	const when = register ? '' : 'Al ejecutar, ';
	const moved = destinations.filter((d) => d.kind === 'existing' && d.count > 0);
	const created = destinations.filter((d) => d.kind === 'new' && d.count > 0);
	const staying = destinations.find((d) => d.kind === 'stay')?.count ?? 0;
	const groups = activityGroupsOf(destinations);

	return (
		<Box sx={{ p: 1.5, borderRadius: '6px', bgcolor: 'action.hover' }}>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ fontWeight: 700, display: 'block', mb: 1 }}
			>
				Qué va a pasar
			</Typography>
			<Stack spacing={0.75}>
				{register && (
					<Consequence icon="heroicons-outline:check-badge">
						{sourceCode
							? `Se ejecuta la orden ${sourceCode} con estas ${form.calfIds.length} cría(s), el ${formatDate(form.header.weaningDate)}: ${
									remainingCount > 0
										? `${remainingCount} cría(s) de la orden siguen pendientes.`
										: 'la orden queda completa.'
								}`
							: `${groups.length > 1 ? 'Las órdenes se crean ya ejecutadas' : 'La orden se crea ya ejecutada'}, con fecha ${formatDate(
									form.header.weaningDate
								)}: no queda nada pendiente.`}
					</Consequence>
				)}
				<WeaningActivitySplit
					groups={groups}
					register={register}
				/>
				{staying > 0 && (
					<Consequence icon="heroicons-outline:home">
						{staying} cría(s) se destetan sin moverse: siguen en su lote actual.
					</Consequence>
				)}
				{moved.map((d) => (
					<Consequence
						key={d.key}
						icon="heroicons-outline:arrows-right-left"
					>
						{when}
						{d.count} cría(s) pasan al lote <strong>{d.label}</strong>.
					</Consequence>
				))}
				{created.map((d) => (
					<Consequence
						key={d.key}
						icon="heroicons-outline:plus-circle"
					>
						{register ? 'Se crea' : 'Al ejecutar se crea'} el lote <strong>{d.label}</strong> con {d.count}{' '}
						cría(s).
					</Consequence>
				))}
				{register && weighedCount > 0 && (
					<Consequence icon="heroicons-outline:scale">
						{weighedCount} peso(s) quedan registrados como peso de destete.
					</Consequence>
				)}
				{register && unweighed > 0 && (
					<Consequence icon="heroicons-outline:scale">
						{unweighed} cría(s) sin pesar: quedan pendientes del peso de destete.
						{undeclared > 0 &&
							` ${undeclared} no están marcadas como «Se pesa después»: la grilla las va a señalar.`}
					</Consequence>
				)}
				{!register && atChuteCount > 0 && (
					<Consequence icon="heroicons-outline:pencil">
						{atChuteCount} cría(s) sin lote: se anota en la manga, en la planilla DEST-01.
					</Consequence>
				)}
				{!register && !form.header.weaningType && (
					<Consequence icon="heroicons-outline:pencil">
						El tipo de destete se marca en la manga (casillero en blanco en la DEST-01).
					</Consequence>
				)}
				{!register && (
					<Consequence icon="heroicons-outline:document-text">
						La orden se cumple en la manga con la planilla DEST-01, o desde la bandeja con "Ejecutar orden".
					</Consequence>
				)}
			</Stack>
		</Box>
	);
};

export default WeaningConfirmConsequences;
