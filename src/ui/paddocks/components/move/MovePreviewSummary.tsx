import { Alert, Stack, Typography } from '@mui/material';
import { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { daysLabel, formatDate } from '@/core/paddocks/domain/rules/paddockRules';

interface MovePreviewSummaryProps {
	moves: PaddockMove[];
}

const lineSx = { fontSize: '0.85rem', color: 'text.primary' } as const;

/** Only what changes: where each batch leaves, where it enters, who it shares with, and the warnings. */
export default function MovePreviewSummary({ moves }: MovePreviewSummaryProps) {
	const date = moves[0]?.date ?? null;
	const warnings = Array.from(new Set(moves.flatMap((m) => m.warnings)));

	return (
		<Stack spacing={1.5}>
			<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{`Fecha: ${formatDate(date)}`}</Typography>
			{moves.map((m) => (
				<Stack key={m.batch.id} spacing={0.25}>
					<Typography sx={{ ...lineSx, fontWeight: 700 }}>{`${m.batch.name} · ${m.batch.heads} cab.`}</Typography>
					{m.from && (
						<Typography sx={lineSx}>{m.from.days === 0 ? `Sale de ${m.from.paddockName ?? 'su potrero'} el mismo día que entró.` : `Sale de ${m.from.paddockName ?? 'su potrero'} después de ${daysLabel(m.from.days)}.`}</Typography>
					)}
					<Typography sx={lineSx}>{m.to ? `Entra a ${m.to.name}.` : 'Queda sin potrero (su propio espacio).'}</Typography>
					{m.sharesWith.length > 0 && (
						<Typography sx={{ ...lineSx, color: 'text.secondary' }}>
							{`Comparte con ${m.sharesWith.map((b) => `${b.name} (${b.heads} cab.)`).join(', ')}.`}
						</Typography>
					)}
				</Stack>
			))}
			{warnings.map((w) => (
				<Alert key={w} severity="warning" sx={{ fontSize: '0.8rem', py: 0.5 }}>
					{w}
				</Alert>
			))}
		</Stack>
	);
}
