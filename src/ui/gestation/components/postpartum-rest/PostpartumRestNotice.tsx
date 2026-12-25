import React from 'react';
import { Alert, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import type { PostpartumRestFemale } from '@/features/gestation/hooks/usePostpartumRest';
import { notFitInService, postpartumRestLine } from './postpartumRestText';

interface PostpartumRestNoticeProps {
	/** The flagged females the order takes (only the chosen ones). */
	females: PostpartumRestFemale[];
	restDays: number;
	accepted: boolean;
	onAcceptedChange: (accepted: boolean) => void;
}

/**
 * In the confirmation of a service: the females that enter without their rest after calving. Those
 * that become fit during it only inform; one that would not be fit before it ends needs the box.
 */
export const PostpartumRestNotice: React.FC<PostpartumRestNoticeProps> = ({
	females,
	restDays,
	accepted,
	onAcceptedChange
}) => {
	if (females.length === 0) return null;

	const notFit = females.filter(notFitInService);
	const fitLater = females.length - notFit.length;

	return (
		<Alert
			severity={notFit.length > 0 ? 'error' : 'warning'}
			sx={{ borderRadius: '6px', fontSize: 'support', py: 0.5, '& .MuiAlert-message': { width: '100%' } }}
		>
			<Typography sx={{ fontSize: 'support', fontWeight: 600 }}>
				{females.length === 1 ? '1 vientre entra' : `${females.length} vientres entran`} sin completar los{' '}
				{restDays} días de descanso después del parto
				{notFit.length > 0 && fitLater > 0
					? ` (${notFit.length} no lo completa antes de que termine el servicio)`
					: ''}
				.
			</Typography>
			<Stack
				component="ul"
				sx={{ m: 0, mt: 0.5, pl: 2.5 }}
			>
				{females.map((female) => (
					<Typography
						key={female.caravan_id}
						component="li"
						sx={{ fontSize: 'support' }}
					>
						<strong>{female.identification}</strong>: {postpartumRestLine(female)}
					</Typography>
				))}
			</Stack>
			{notFit.length > 0 && (
				<FormControlLabel
					sx={{ mt: 0.5 }}
					control={
						<Checkbox
							size="small"
							checked={accepted}
							onChange={(e) => onAcceptedChange(e.target.checked)}
						/>
					}
					label={
						<Typography sx={{ fontSize: 'support' }}>
							{notFit.length === 1 ? 'La incluyo igual' : 'Las incluyo igual'}
						</Typography>
					}
				/>
			)}
		</Alert>
	);
};

export default PostpartumRestNotice;
