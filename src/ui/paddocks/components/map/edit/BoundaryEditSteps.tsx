import { Box, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

/** 0: choose the paddock · 1: mark the corners · 2: check and save. */
export type EditStep = 0 | 1 | 2;

const LABELS = ['Potrero', 'Esquinas', 'Guardar'] as const;

/** Where the producer is in drawing an outline: the step in progress stands out, the done ones are checked. */
export default function BoundaryEditSteps({ step }: { step: EditStep }) {
	return (
		<Box
			component="ol"
			sx={{ display: 'flex', gap: 1, m: 0, p: 0, listStyle: 'none' }}
		>
			{LABELS.map((label, index) => {
				const done = index < step;
				const current = index === step;

				return (
					<Box
						component="li"
						key={label}
						aria-current={current ? 'step' : undefined}
						sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}
					>
						<Box
							sx={{
								width: 22,
								height: 22,
								flexShrink: 0,
								borderRadius: '50%',
								display: 'grid',
								placeItems: 'center',
								fontSize: '0.75rem',
								fontWeight: 700,
								bgcolor: current ? 'primary.main' : done ? 'success.main' : 'action.selected',
								color: current || done ? 'common.white' : 'text.secondary'
							}}
						>
							{done ? <FuseSvgIcon size={14}>heroicons-outline:check</FuseSvgIcon> : index + 1}
						</Box>
						<Typography
							variant="caption"
							noWrap
							sx={{ fontWeight: current ? 700 : 500, color: current ? 'text.primary' : 'text.secondary' }}
						>
							{label}
						</Typography>
					</Box>
				);
			})}
		</Box>
	);
}
