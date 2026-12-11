import { Box, Skeleton, Typography } from '@mui/material';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';

const MAX_SHOWN = 15;

/** Recent entries and exits for the selected paddock, newest first. */
export default function PaddockDetailMovements({ paddockId }: { paddockId: number }) {
	const { data: stays, isLoading } = usePaddockHistory(paddockId);

	if (isLoading) {
		return (
			<Skeleton
				variant="rounded"
				height={64}
				sx={{ mx: 3, mb: 2 }}
			/>
		);
	}

	const events = (stays ?? [])
		.flatMap((s) => [
			{ date: s.enteredOn, text: `Entró ${s.batchName ?? 'un lote'}` },
			...(s.leftOn
				? [
						{
							date: s.leftOn,
							text: `Salió ${s.batchName ?? 'un lote'}${s.exitSourceLabel ? ` · ${s.exitSourceLabel}` : ''}`
						}
					]
				: [])
		])
		.sort((a, b) => b.date.localeCompare(a.date));

	return (
		<Box sx={{ px: 3, pb: 3 }}>
			{events.length === 0 ? (
				<Typography sx={{ py: 1, fontSize: '0.82rem', color: 'text.secondary' }}>
					Todavía no tiene movimientos registrados.
				</Typography>
			) : (
				events.slice(0, MAX_SHOWN).map((event, index) => (
					<Box
						key={`${event.date}-${index}`}
						sx={{
							display: 'grid',
							gridTemplateColumns: '104px minmax(0, 1fr)',
							gap: 1.5,
							py: 1,
							borderBottom: 1,
							borderColor: 'divider'
						}}
					>
						<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
							{formatDate(event.date)}
						</Typography>
						<Typography sx={{ fontSize: '0.82rem' }}>{event.text}</Typography>
					</Box>
				))
			)}
		</Box>
	);
}
