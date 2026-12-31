import React from 'react';
import { Box, FormControlLabel, Radio, RadioGroup, TextField, Typography } from '@mui/material';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import BullDestinationsTable from './BullDestinationsTable';
import { bullDestinationItems } from './bullDestinationItems';
import { DestinationMode, WithdrawalDestinations } from './useWithdrawalDestinations';

interface WithdrawalDestinationsSectionProps {
	bulls: Caravan[];
	destinations: WithdrawalDestinations;
	/** Set on "Confirmar" when a bull has no destination. */
	showErrors: boolean;
	disabled: boolean;
}

/** "2. Lote(s) de destino": one batch for the whole torada, or one per bull. */
export const WithdrawalDestinationsSection: React.FC<WithdrawalDestinationsSectionProps> = ({
	bulls,
	destinations,
	showErrors,
	disabled
}) => {
	const { mode, common, individual, originByBull, missing } = destinations;
	const commonOptions = destinations.destinationsFor(bulls.map((bull) => bull.id));
	const originName = (bullId: number) =>
		destinations.destinationsFor([bullId]).find((batch) => batch.id === originByBull.get(bullId))?.name ?? null;
	const sharedOrigin =
		common !== '' && bulls.length > 0 && bulls.every((b) => originByBull.get(b.id) === common) ? common : null;
	const commonError = showErrors && mode === 'COMMON' && missing.length > 0;

	const commonHelp = commonError
		? 'Indicá a qué lote va la torada.'
		: sharedOrigin !== null
			? `Siguen en ${originName(bulls[0].id)}, su lote: sólo salen del servicio.`
			: 'Todos los toros activos irán juntos a este lote.';

	return (
		<Box>
			<Typography
				variant="caption"
				sx={{ fontWeight: 600, color: 'text.secondary', mb: 1, display: 'block' }}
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
					{bullDestinationItems(commonOptions)}
				</TextField>
			) : (
				<BullDestinationsTable
					bulls={bulls.map((bull) => ({
						id: bull.id,
						identification: bull.identification,
						origin: originName(bull.id)
					}))}
					batchesFor={(bullId) => destinations.destinationsFor([bullId])}
					values={individual}
					onChange={destinations.changeIndividual}
					showErrors={showErrors}
					disabled={disabled}
				/>
			)}
		</Box>
	);
};

export default WithdrawalDestinationsSection;
