import { Box, Stack, Typography } from '@mui/material';
import { stayText } from '@/core/service-orders/domain/rules/sireCandidates';
import type { LooseBull } from '@/features/gestation/hooks/useServiceIncidents';

/** Bulls of no order that shared the paddock with the females of the service: possible sires, not its bulls. */
export default function LooseBullsList({ bulls }: { bulls: LooseBull[] }) {
	if (bulls.length === 0) return null;

	return (
		<Box>
			<Typography
				variant="overline"
				sx={{ color: 'text.secondary', fontWeight: 600 }}
			>
				Con las vacas, sin ser del servicio
			</Typography>
			<Stack
				spacing={1}
				sx={{ mt: 0.5, pl: 1.5, borderLeft: 2, borderColor: 'divider' }}
			>
				{bulls.map((bull) => (
					<Box key={`${bull.id}-${bull.from}`}>
						<Typography
							variant="body2"
							sx={{ fontWeight: 600 }}
						>
							{bull.tag}
						</Typography>
						<Typography
							variant="caption"
							sx={{ color: 'text.secondary', display: 'block' }}
						>
							{[stayText(bull.from, bull.until), bull.paddock.name, bull.batch?.name].filter(Boolean).join(' · ')}
						</Typography>
					</Box>
				))}
			</Stack>
			<Typography
				variant="caption"
				sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}
			>
				Cuentan como posibles padres de las vacas que estaban con ellos.
			</Typography>
		</Box>
	);
}
