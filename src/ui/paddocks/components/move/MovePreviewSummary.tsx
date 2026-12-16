import { Alert, Stack, Typography } from '@mui/material';
import { PaddockBatchRef, PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { daysLabel, formatDate } from '@/core/paddocks/domain/rules/paddockRules';

interface MovePreviewSummaryProps {
	moves: PaddockMove[];
}

const lineSx = { fontSize: '0.85rem', color: 'text.primary' } as const;

const headsLabel = (heads: number) => (heads > 0 ? `${heads} cab.` : 'vacío');

const leavesLine = ({ from }: PaddockMove): string | null => {
	if (!from) return null;

	const place = from.paddockName ?? 'su potrero';

	return from.days === 0
		? `Sale de ${place} el mismo día que entró.`
		: `Sale de ${place} después de ${daysLabel(from.days)}.`;
};

/** Who is already in the target paddock: the batches that move together are not told as company. */
function neighboursOf(moves: PaddockMove[]): PaddockBatchRef[] {
	const moving = new Set(moves.map((m) => m.batch.id));
	const others = new Map(moves.flatMap((m) => m.sharesWith.map((b) => [b.id, b] as const)));

	return [...others.values()].filter((b) => !moving.has(b.id));
}

/** Only what changes: where each batch leaves, where they enter, who they share with, and the warnings. */
export default function MovePreviewSummary({ moves }: MovePreviewSummaryProps) {
	const date = moves[0]?.date ?? null;
	const to = moves[0]?.to ?? null;
	const several = moves.length > 1;
	const neighbours = neighboursOf(moves);
	const warnings = Array.from(new Set(moves.flatMap((m) => m.warnings)));

	return (
		<Stack spacing={1.5}>
			<Typography
				sx={{ fontSize: '0.8rem', color: 'text.secondary' }}
			>{`Fecha: ${formatDate(date)}`}</Typography>
			{moves.map((m) => (
				<Stack
					key={m.batch.id}
					spacing={0.25}
				>
					<Typography
						sx={{ ...lineSx, fontWeight: 700 }}
					>{`${m.batch.name} · ${headsLabel(m.batch.heads)}`}</Typography>
					{m.from && <Typography sx={lineSx}>{leavesLine(m)}</Typography>}
				</Stack>
			))}
			<Stack spacing={0.25}>
				<Typography sx={lineSx}>
					{to
						? `${several ? 'Entran' : 'Entra'} a ${to.name}.`
						: 'Queda sin potrero (su propio espacio).'}
				</Typography>
				{neighbours.length > 0 && (
					<Typography sx={{ ...lineSx, color: 'text.secondary' }}>
						{`${several ? 'Comparten' : 'Comparte'} con ${neighbours.map((b) => `${b.name} (${headsLabel(b.heads)})`).join(', ')}.`}
					</Typography>
				)}
			</Stack>
			{warnings.map((w) => (
				<Alert
					key={w}
					severity="warning"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					{w}
				</Alert>
			))}
		</Stack>
	);
}
