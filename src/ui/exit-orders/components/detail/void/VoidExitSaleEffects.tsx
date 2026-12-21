import React from 'react';
import { Alert, Box, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ExitSaleVoidPreview } from '@/features/exit-orders/types';

interface VoidExitSaleEffectsProps {
	preview: ExitSaleVoidPreview;
	dteAcknowledged: boolean;
	onAcknowledgeDte: (value: boolean) => void;
	dteError?: string;
}

/**
 * What voiding the sale will do, read from the backend: the animals that cannot go back (they
 * stop it), what goes back where, and the DTE that stays in force at SENASA (acknowledged, never
 * a blocker).
 */
export const VoidExitSaleEffects: React.FC<VoidExitSaleEffectsProps> = ({
	preview,
	dteAcknowledged,
	onAcknowledgeDte,
	dteError
}) => (
	<Stack spacing={1.5}>
		{preview.blockers.length > 0 && (
			<Alert
				severity="error"
				sx={{ borderRadius: '6px' }}
			>
				<Typography sx={{ fontSize: '0.85rem', fontWeight: 600, mb: 0.5 }}>
					La venta no se puede anular:
				</Typography>
				{preview.blockers.map((blocker) => (
					<Typography
						key={blocker}
						sx={{ fontSize: '0.85rem' }}
					>
						{blocker}
					</Typography>
				))}
			</Alert>
		)}

		{preview.can_void && (
			<Box>
				<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mb: 1 }}>
					Al anularla, los animales vuelven como si nunca hubieran salido:
				</Typography>
				<Stack spacing={0.75}>
					{preview.effects.map((effect) => (
						<Stack
							key={effect}
							direction="row"
							spacing={1}
							alignItems="flex-start"
						>
							<FuseSvgIcon
								size={16}
								sx={{ color: 'success.main', mt: '2px' }}
							>
								heroicons-outline:arrow-uturn-left
							</FuseSvgIcon>
							<Typography sx={{ fontSize: '0.875rem' }}>{effect}</Typography>
						</Stack>
					))}
				</Stack>
			</Box>
		)}

		{preview.can_void && preview.dte_numbers.length > 0 && (
			<Alert
				severity="warning"
				sx={{ borderRadius: '6px' }}
			>
				<Typography sx={{ fontSize: '0.85rem' }}>
					El DTE {preview.dte_numbers.join(', ')} sigue vigente en SENASA: la anulación acá no lo
					anula allá.
				</Typography>
				<FormControlLabel
					control={
						<Checkbox
							size="small"
							checked={dteAcknowledged}
							onChange={(event) => onAcknowledgeDte(event.target.checked)}
						/>
					}
					label={<Typography sx={{ fontSize: '0.85rem' }}>Entendido, lo anulo en SENASA.</Typography>}
				/>
				{dteError && (
					<Typography sx={{ fontSize: '0.8rem', color: 'error.main' }}>{dteError}</Typography>
				)}
			</Alert>
		)}
	</Stack>
);

export default VoidExitSaleEffects;
