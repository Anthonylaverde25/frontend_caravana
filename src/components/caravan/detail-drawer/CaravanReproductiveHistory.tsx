import { useState } from 'react';
import { Box, ButtonBase, CircularProgress, Stack, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { CALF_LOSS_KINDS, type ReproductiveEvent } from '@/core/caravans/domain/entities/ReproductiveHistory';
import { useCaravanReproductiveHistory } from '@/features/caravans/hooks/useCaravanReproductiveHistory';
import { formatDate } from 'src/ui/herd/utils/herdFormat';

interface CaravanReproductiveHistoryProps {
	caravanId: number;
}

/** The newest ones; the rest one click away. */
const FIRST_SHOWN = 5;

function dotColor(event: ReproductiveEvent) {
	return (theme: Theme) => {
		if (CALF_LOSS_KINDS.has(event.kind)) return theme.palette.warning.main;
		if (event.kind === 'SERVICE') return theme.palette.text.disabled;
		if (event.kind === 'EMPTY_AT_RECHECK') return theme.palette.error.light;

		return theme.palette.success.main;
	};
}

/**
 * Her services (with the verdict of each) and her pregnancies (with how each ended), newest first:
 * what explains her state today, a calf lost apart from a service failed.
 */
export function CaravanReproductiveHistory({ caravanId }: CaravanReproductiveHistoryProps) {
	const { data, isLoading } = useCaravanReproductiveHistory(caravanId);
	const [showAll, setShowAll] = useState(false);

	if (isLoading) {
		return <CircularProgress size={18} />;
	}

	if (!data?.allowed) {
		return null;
	}

	const events = showAll ? data.events : data.events.slice(0, FIRST_SHOWN);

	return (
		<Box
			component="section"
			aria-label="Historial reproductivo"
		>
			<Typography
				component="h3"
				sx={{ fontSize: 'support', fontWeight: 600, mb: 1.25 }}
			>
				Historial reproductivo
			</Typography>

			{data.events.length === 0 ? (
				<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
					Todavía no estuvo en un servicio ni tuvo preñeces registradas.
				</Typography>
			) : (
				<Box
					component="ol"
					sx={{ m: 0, p: 0, listStyle: 'none' }}
				>
					{events.map((event, index) => (
						<Box
							component="li"
							key={`${event.kind}-${event.gestation_id ?? event.service_order_id ?? index}`}
							sx={{ display: 'grid', gridTemplateColumns: '20px 1fr', columnGap: 1 }}
						>
							<Box
								aria-hidden="true"
								sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
							>
								<Box sx={{ width: 9, height: 9, mt: '5px', borderRadius: '50%', bgcolor: dotColor(event) }} />
								{index < events.length - 1 && <Box sx={{ flex: 1, width: 2, mt: 0.5, bgcolor: 'divider' }} />}
							</Box>
							<Stack
								spacing={0.25}
								sx={{ pb: 1.75, minWidth: 0 }}
							>
								<Stack
									direction="row"
									justifyContent="space-between"
									spacing={1}
								>
									<Typography sx={{ fontSize: 'support', fontWeight: 600 }}>{event.title}</Typography>
									<Typography
										variant="caption"
										sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
									>
										{formatDate(event.date)}
									</Typography>
								</Stack>
								{event.detail && (
									<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{event.detail}</Typography>
								)}
							</Stack>
						</Box>
					))}
				</Box>
			)}

			{data.events.length > FIRST_SHOWN && (
				<ButtonBase
					onClick={() => setShowAll((value) => !value)}
					sx={{ fontSize: 'support', fontWeight: 600, color: 'primary.main' }}
				>
					{showAll ? 'Ver menos' : `Ver los ${data.events.length}`}
				</ButtonBase>
			)}
		</Box>
	);
}

export default CaravanReproductiveHistory;
