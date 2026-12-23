import { Box, Skeleton, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { paddockMovements, type PaddockMovement } from '@/core/paddocks/domain/rules/paddockMovements';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';

const MAX_SHOWN = 15;

const MARK: Record<PaddockMovement['kind'], { icon: string; color: string }> = {
	Entró: { icon: 'heroicons-outline:arrow-down-left', color: '#15803D' },
	Salió: { icon: 'heroicons-outline:arrow-up-right', color: '#64748B' }
};

/** Newest first, as they come: each day once, with what entered and left under it. */
function byDay(events: PaddockMovement[]): [string, PaddockMovement[]][] {
	const days = new Map<string, PaddockMovement[]>();
	events.forEach((event) => days.set(event.date, [...(days.get(event.date) ?? []), event]));

	return [...days.entries()];
}

/** Recent entries and exits of the chosen paddock, grouped by day. */
export default function PaddockMapMovements({ paddockId }: { paddockId: number }) {
	const { data: stays, isLoading } = usePaddockHistory(paddockId);

	if (isLoading) {
		return (
			<Skeleton
				variant="rounded"
				height={64}
			/>
		);
	}

	const days = byDay(paddockMovements(stays ?? []).slice(0, MAX_SHOWN));

	if (days.length === 0) {
		return (
			<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
				Todavía no tiene movimientos registrados.
			</Typography>
		);
	}

	return days.map(([date, events]) => (
		<Box
			key={date}
			sx={{ mb: 2 }}
		>
			<Typography
				component="h3"
				sx={{ mb: 0.5, fontSize: '0.875rem', fontWeight: 600 }}
			>
				{formatDate(date)}
			</Typography>
			{events.map((event) => {
				const { icon, color } = MARK[event.kind];

				return (
					<Box
						key={event.key}
						sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}
					>
						<Box
							sx={{
								display: 'grid',
								placeItems: 'center',
								width: 32,
								height: 32,
								flexShrink: 0,
								borderRadius: '50%',
								bgcolor: alpha(color, 0.13),
								color
							}}
						>
							<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>
						</Box>
						<Box sx={{ minWidth: 0 }}>
							<Typography sx={{ fontSize: '0.875rem', fontWeight: 500 }}>{event.batchName}</Typography>
							<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
								{[event.kind, event.exitLabel].filter(Boolean).join(' · ')}
							</Typography>
						</Box>
					</Box>
				);
			})}
		</Box>
	));
}
