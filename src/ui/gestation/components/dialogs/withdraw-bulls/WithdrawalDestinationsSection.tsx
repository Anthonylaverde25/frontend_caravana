import React from 'react';
import {
	Box,
	FormControlLabel,
	MenuItem,
	Paper,
	Radio,
	RadioGroup,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TextField,
	Typography
} from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { DestinationMode, WithdrawalDestinations } from './useWithdrawalDestinations';

interface WithdrawalDestinationsSectionProps {
	bulls: Caravan[];
	batches: Batch[];
	destinations: WithdrawalDestinations;
	/** Set on "Confirmar" when a bull has no destination. */
	showErrors: boolean;
	disabled: boolean;
}

/** "2. Lote(s) de destino": one batch for the whole torada, or one per bull. */
export const WithdrawalDestinationsSection: React.FC<WithdrawalDestinationsSectionProps> = ({
	bulls,
	batches,
	destinations,
	showErrors,
	disabled
}) => {
	const { mode, common, individual, originByBull, missing } = destinations;
	const nameOf = (batchId: number | null) => batches.find((b) => b.id === batchId)?.name ?? null;
	const sharedOrigin =
		common !== '' && bulls.length > 0 && bulls.every((b) => originByBull.get(b.id) === common) ? common : null;
	const commonError = showErrors && mode === 'COMMON' && missing.length > 0;

	const commonHelp = commonError
		? 'Indicá a qué lote va la torada.'
		: sharedOrigin !== null
			? `Siguen en ${nameOf(sharedOrigin)}, su lote: sólo salen del servicio.`
			: 'Todos los toros activos irán juntos a este lote.';

	return (
		<Box>
			<Typography
				variant="caption"
				sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary', mb: 1, display: 'block' }}
			>
				2. Lote(s) de Destino para la Torada ({bulls.length} machos)
			</Typography>

			<RadioGroup
				row
				value={mode}
				onChange={(e) => destinations.changeMode(e.target.value as DestinationMode)}
				sx={{ mb: 1.5 }}
			>
				<FormControlLabel
					value="COMMON"
					control={<Radio size="small" />}
					label={
						<Typography
							variant="body2"
							sx={{ fontWeight: 600 }}
						>
							Lote común para todos
						</Typography>
					}
				/>
				<FormControlLabel
					value="INDIVIDUAL"
					control={<Radio size="small" />}
					label={
						<Typography
							variant="body2"
							sx={{ fontWeight: 600 }}
						>
							Diferenciar por toro
						</Typography>
					}
				/>
			</RadioGroup>

			{mode === 'COMMON' ? (
				<TextField
					select
					fullWidth
					variant="filled"
					size="small"
					label="Lote de destino"
					value={common}
					onChange={(e) => destinations.changeCommon(Number(e.target.value))}
					disabled={disabled}
					error={commonError}
					helperText={commonHelp}
				>
					{batches.map((b) => (
						<MenuItem
							key={b.id}
							value={b.id}
						>
							{b.name}
						</MenuItem>
					))}
				</TextField>
			) : (
				<Paper
					variant="outlined"
					sx={{ borderRadius: '6px', overflow: 'hidden' }}
				>
					<Table size="small">
						<TableHead sx={{ bgcolor: (theme) => theme.palette.action.hover }}>
							<TableRow>
								<TableCell sx={{ fontWeight: 700, fontSize: '0.72rem' }}>Toro</TableCell>
								<TableCell sx={{ fontWeight: 700, fontSize: '0.72rem' }}>Lote Destino</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{bulls.map((bull) => {
								const origin = nameOf(originByBull.get(bull.id) ?? null);
								const rowError = showErrors && !individual[bull.id];

								return (
									<TableRow key={bull.id}>
										<TableCell sx={{ py: 1 }}>
											<Typography
												variant="body2"
												sx={{ fontWeight: 800, fontFamily: 'monospace', color: '#2563eb' }}
											>
												#{bull.identification}
											</Typography>
											<Typography
												variant="caption"
												color="text.secondary"
											>
												{origin ? `Vino de ${origin}` : 'Sin registro de origen'}
											</Typography>
										</TableCell>
										<TableCell sx={{ py: 1 }}>
											<TextField
												select
												size="small"
												variant="filled"
												fullWidth
												value={individual[bull.id] || ''}
												onChange={(e) =>
													destinations.changeIndividual(bull.id, Number(e.target.value))
												}
												disabled={disabled}
												error={rowError}
												helperText={rowError ? 'Indicá a qué lote va.' : undefined}
											>
												{batches.map((b) => (
													<MenuItem
														key={b.id}
														value={b.id}
													>
														{b.name}
													</MenuItem>
												))}
											</TextField>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</Paper>
			)}
		</Box>
	);
};

export default WithdrawalDestinationsSection;
