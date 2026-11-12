import { Box, Tooltip, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import { formatKg, unweighedCount } from './batchFigures';

/** Amber that reads at 4.5:1 on the white sheet; the theme's lighter warning in dark mode. */
const warningInk = (t: Theme) => (t.palette.mode === 'dark' ? t.palette.warning.light : '#b45309');

interface BatchIdentityLineProps {
	batch: ActivityBatch;
	/** False when nobody declared the management system: then nothing is claimed about it. */
	showManagementSystem: boolean;
	/** Only worth a word when the company has more than one farm. */
	showFarm: boolean;
}

/** What the batch is and how it is run: type · management system (· farm). */
export function BatchIdentityLine({ batch, showManagementSystem, showFarm }: BatchIdentityLineProps) {
	const parts: React.ReactNode[] = [];

	if (batch.batchTypeName) parts.push(<span key="type">{batch.batchTypeName}</span>);

	if (showManagementSystem) {
		parts.push(
			<Box
				key="management"
				component="span"
				sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
			>
				<FuseSvgIcon size={13}>{batch.isConfined ? 'heroicons-outline:home' : 'heroicons-outline:sun'}</FuseSvgIcon>
				{batch.isConfined ? 'A corral' : 'A campo'}
			</Box>
		);
	}

	if (showFarm && batch.farmName) parts.push(<span key="farm">{batch.farmName}</span>);

	if (parts.length === 0) return null;

	return (
		<Typography
			component="div"
			noWrap
			sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: '0.78rem', color: 'text.secondary' }}
		>
			{parts.flatMap((part, i) => (i === 0 ? [part] : [<span key={`sep-${i}`} aria-hidden>·</span>, part]))}
		</Typography>
	);
}

interface BatchFiguresLineProps {
	batch: ActivityBatch;
}

/**
 * Average and live weight, plus what the average leaves out: caravans not weighed and head still
 * to identify. An empty batch has no weights; it says whether it was emptied or never stocked.
 */
export function BatchFiguresLine({ batch }: BatchFiguresLineProps) {
	const pending = batch.pendingIdentificationCount ?? 0;
	const isEmpty = !batch.count && pending === 0;
	const unweighed = unweighedCount(batch);

	if (isEmpty) {
		return (
			<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
				{batch.wasEmptied ? 'Vacío · reutilizable' : 'Sin animales'}
			</Typography>
		);
	}

	return (
		<Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
			<Typography sx={{ fontSize: '0.78rem', color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
				{batch.current_weight != null ? (
					<>
						{formatKg(batch.current_weight)} kg{' '}
						<Box component="span" sx={{ color: 'text.secondary' }}>prom.</Box>
						{batch.total_weight != null && batch.total_weight > 0 && (
							<>
								<Box component="span" aria-hidden sx={{ color: 'text.disabled', mx: 0.75 }}>·</Box>
								{formatKg(batch.total_weight)} kg{' '}
								<Box component="span" sx={{ color: 'text.secondary' }}>en pie</Box>
							</>
						)}
					</>
				) : (
					<Box component="span" sx={{ color: 'text.secondary' }}>Sin pesadas</Box>
				)}
			</Typography>

			<Box sx={{ display: 'flex', gap: 1.25 }}>
				{unweighed > 0 && batch.current_weight != null && (
					<Tooltip title={`Promedio sobre ${batch.weighed_count} de ${batch.count}`}>
						<Typography
							sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.75rem', fontWeight: 600, color: warningInk, whiteSpace: 'nowrap' }}
						>
							<FuseSvgIcon size={13}>heroicons-outline:exclamation-triangle</FuseSvgIcon>
							{unweighed} sin pesar
						</Typography>
					</Tooltip>
				)}
				{pending > 0 && (
					<Tooltip title="Recibidas por cabezas; sus caravanas están por cargar">
						<Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: warningInk, whiteSpace: 'nowrap' }}>
							{pending} por identificar
						</Typography>
					</Tooltip>
				)}
			</Box>
		</Box>
	);
}
