import {
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogContent,
	FormControlLabel,
	FormHelperText,
	IconButton,
	Radio,
	RadioGroup,
	Stack,
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { HeiferDestination, PassToGrowingResult } from '@/features/batches/hooks/usePassHeifersToGrowing';
import { answerLabel } from '@/ui/gestation/components/service-verification/VerificationQuestion';
import PassToGrowingHeifers from './PassToGrowingHeifers';
import PassToGrowingTargetField from './PassToGrowingTargetField';
import { usePassToGrowing } from './usePassToGrowing';

interface PassToGrowingDialogProps {
	source: { id: number; name: string };
	paddockId: number;
	/** The empty heifers of the batch. */
	heifers: Caravan[];
	onClose: () => void;
	onDone: (result: PassToGrowingResult) => void;
}

const DESTINATIONS: { value: HeiferDestination; label: string }[] = [
	{ value: 'REPLACEMENT', label: answerLabel('TO_REPLACEMENT', 'HEIFERS') },
	{ value: 'UNDECIDED', label: answerLabel('DECIDE_LATER', 'HEIFERS') }
];

/**
 * «Pasar a Recría»: heifers of a fattening batch change of batch before they go to a service,
 * without leaving the paddock. Nothing comes answered. Mount it only while it is open.
 */
export default function PassToGrowingDialog({ source, paddockId, heifers, onClose, onDone }: PassToGrowingDialogProps) {
	const form = usePassToGrowing({ source, paddockId, heifers, onDone });

	return (
		<Dialog
			open
			onClose={form.busy ? undefined : onClose}
			fullWidth
			maxWidth="sm"
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<Box
				sx={{
					p: 2,
					px: 3,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Typography
					variant="h6"
					sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
				>
					{`Pasar a Recría · ${source.name}`}
				</Typography>
				<IconButton
					onClick={onClose}
					disabled={form.busy}
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2.5}>
					<Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
						Los toros sirven lotes de Cría y de Recría. Las vaquillonas cambian de lote y siguen en el mismo potrero.
					</Typography>
					<Box>
						<Typography sx={{ fontSize: '0.9rem', fontWeight: 700 }}>¿Qué vaquillonas pasan?</Typography>
						<PassToGrowingHeifers
							heifers={heifers}
							leftOut={form.leftOut}
							onChange={(next) => {
								form.setLeftOut(next);
								form.clearError('caravan_ids');
							}}
							error={form.errors.caravan_ids}
						/>
					</Box>
					<Box>
						<Typography sx={{ fontSize: '0.9rem', fontWeight: 700 }}>¿Qué destino tienen ahora?</Typography>
						<RadioGroup
							value={form.destination ?? ''}
							onChange={(e) => {
								form.setDestination(e.target.value as HeiferDestination);
								form.clearError('heifer_destination');
							}}
						>
							{DESTINATIONS.map(({ value, label }) => (
								<FormControlLabel
									key={value}
									value={value}
									control={
										<Radio
											size="small"
											sx={{ py: 0.5 }}
										/>
									}
									label={<Typography sx={{ fontSize: '0.875rem' }}>{label}</Typography>}
								/>
							))}
						</RadioGroup>
						{form.errors.heifer_destination && <FormHelperText error>{form.errors.heifer_destination}</FormHelperText>}
					</Box>
					<PassToGrowingTargetField form={form} />
					<TextField
						type="date"
						size="small"
						variant="filled"
						label="Fecha en que pasan"
						value={form.date}
						onChange={(e) => {
							form.setDate(e.target.value);
							form.clearError('date');
						}}
						InputLabelProps={{ shrink: true }}
						error={!!form.errors.date}
						helperText={form.errors.date}
						sx={{ bgcolor: 'action.hover', maxWidth: 240 }}
					/>
				</Stack>
			</DialogContent>

			<Box
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center'
				}}
			>
				<Button
					variant="text"
					onClick={onClose}
					disabled={form.busy}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={form.submit}
					disabled={form.busy}
					startIcon={
						form.busy ? (
							<CircularProgress
								size={14}
								color="inherit"
							/>
						) : undefined
					}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 700,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					{`Pasar ${form.chosen.length} a Recría`}
				</Button>
			</Box>
		</Dialog>
	);
}
