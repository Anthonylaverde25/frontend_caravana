import { Box, Skeleton, Typography } from '@mui/material';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';

const SHOWN = 6;

/** What came in and out of the paddock, newest first: built from its stays. */
export function PaddockSheetMovements({ paddockId }: { paddockId: number }) {
	const { data: stays, isLoading } = usePaddockHistory(paddockId);

	if (isLoading)
		return (
			<Skeleton
				variant="rounded"
				height={64}
				sx={{ mx: 3 }}
			/>
		);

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
		<Box sx={{ px: 3, pb: 2.5 }}>
			{events.length === 0 && (
				<Typography sx={{ py: 1, fontSize: '0.8rem', color: 'text.secondary' }}>
					Todavía no tiene movimientos.
				</Typography>
			)}
			{events.slice(0, SHOWN).map((e, i) => (
				<Box
					key={`${e.date}-${i}`}
					sx={{
						display: 'grid',
						gridTemplateColumns: '110px minmax(0, 1fr)',
						gap: 1.5,
						py: 1.1,
						borderBottom: 1,
						borderColor: 'divider'
					}}
				>
					<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>{formatDate(e.date)}</Typography>
					<Typography sx={{ fontSize: '0.82rem' }}>{e.text}</Typography>
				</Box>
			))}
			<Typography sx={{ pt: 1.25, fontSize: '0.75rem', color: 'text.secondary' }}>
				El historial completo está en «Historial de Movimientos».
			</Typography>
		</Box>
	);
}

export default PaddockSheetMovements;
