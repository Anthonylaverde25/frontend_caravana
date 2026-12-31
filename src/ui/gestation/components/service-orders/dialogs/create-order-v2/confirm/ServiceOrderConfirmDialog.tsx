import React from 'react';
import { Box, Button, CircularProgress, Dialog, IconButton, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ServiceOrderConfirmSummary, { ServiceOrderConfirmSummaryProps } from './ServiceOrderConfirmSummary';
import ServiceOrderConsequences, { type ServiceOrderConsequencesProps } from './ServiceOrderConsequences';
import PostpartumRestNotice from '@/ui/gestation/components/postpartum-rest/PostpartumRestNotice';
import type { OrderPostpartumRest } from '../useOrderPostpartumRest';

interface ServiceOrderConfirmDialogProps extends ServiceOrderConfirmSummaryProps, ServiceOrderConsequencesProps {
	open: boolean;
	submitLabel: string;
	busy: boolean;
	/** Females entering without their rest after calving, and the user's word for the ones not fit in it. */
	postpartumRest?: OrderPostpartumRest;
	/** Where each batch's place draws its questions: who else would be with the bulls. */
	questionsSlotRef?: (element: HTMLElement | null) => void;
	/** "Volver": back to the sheet, with everything still declared there. */
	onClose: () => void;
	onConfirm: () => void;
}

/**
 * The confirmation over the sheet, read back as a whole: what each batch gets and what will happen.
 * Only the questions of the place are answered here; "Volver" goes back to the dialog that declared
 * the rest.
 */
export const ServiceOrderConfirmDialog: React.FC<ServiceOrderConfirmDialogProps> = ({
	open,
	submitLabel,
	busy,
	onClose,
	onConfirm,
	postpartumRest,
	questionsSlotRef,
	placeSummaries,
	outcomeSlotRef,
	...summary
}) => {
	const registering = summary.mode === 'register';

	return (
		<Dialog
			open={open}
			onClose={busy ? undefined : onClose}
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
				<Box sx={{ minWidth: 0 }}>
					<Typography
						variant="h6"
						sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}
					>
						{registering ? 'Registrar orden de servicio' : 'Confirmar orden de servicio'}
					</Typography>
					<Typography
						variant="caption"
						color="text.secondary"
					>
						{registering
							? 'El servicio ya ocurrió: revisá lo que se va a registrar. Para cambiar algo, volvé.'
							: 'Revisá lo que dice la orden antes de confirmarla. Para cambiar algo, volvé.'}
					</Typography>
				</Box>
				<IconButton
					onClick={onClose}
					disabled={busy}
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
				<ServiceOrderConfirmSummary {...summary} />
				<Box
					ref={questionsSlotRef}
					sx={{ display: 'flex', flexDirection: 'column', gap: 2, '&:empty': { display: 'none' } }}
				/>
				{!registering && postpartumRest && (
					<PostpartumRestNotice
						females={postpartumRest.taken}
						restDays={postpartumRest.restDays}
						accepted={postpartumRest.accepted}
						onAcceptedChange={postpartumRest.setAccepted}
					/>
				)}
				<ServiceOrderConsequences
					mode={summary.mode}
					type={summary.type}
					lots={summary.lots}
					details={summary.details}
					placeSummaries={placeSummaries}
					outcomeSlotRef={outcomeSlotRef}
				/>
			</Box>

			<Box
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					gap: 1
				}}
			>
				<Button
					variant="text"
					onClick={onClose}
					disabled={busy}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Volver
				</Button>
				<Button
					variant="contained"
					onClick={onConfirm}
					disabled={busy}
					startIcon={
						busy ? (
							<CircularProgress
								size={14}
								color="inherit"
							/>
						) : (
							<FuseSvgIcon size={16}>heroicons-outline:check</FuseSvgIcon>
						)
					}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 600,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					{submitLabel}
				</Button>
			</Box>
		</Dialog>
	);
};

export default ServiceOrderConfirmDialog;
