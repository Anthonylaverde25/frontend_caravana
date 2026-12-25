import { Alert, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import type { DiagnosisFemale, OtherOrderKind } from '@/features/gestation/hooks/useServiceOrders';
import { tactoStartPath } from '../tacto-start/tactoStart';

const heads = (count: number) => (count === 1 ? '1 vientre' : `${count} vientres`);

function sentence(kind: OtherOrderKind, count: number): string {
	switch (kind) {
		case 'LOAD_THERE':
			return `${heads(count)} ${count === 1 ? 'tiene su servicio' : 'tienen su servicio'} en otra orden: el tacto se carga allá, en`;
		case 'CHECKED_THERE':
			return `${heads(count)} se ${count === 1 ? 'tactó' : 'tactaron'} en`;
		default:
			return `${heads(count)} ya ${count === 1 ? 'estaba preñado' : 'estaban preñados'} al empezar, desde`;
	}
}

/** Females of the order whose tacto is a matter of another one, with the way there. */
export default function OtherOrderNotice({ females }: { females: DiagnosisFemale[] }) {
	const groups = new Map<string, { id: number; code: string; kind: OtherOrderKind; count: number }>();
	females.forEach(({ other_order: other }) => {
		if (!other) return;

		const key = `${other.kind}:${other.id}`;
		groups.set(key, { ...other, count: (groups.get(key)?.count ?? 0) + 1 });
	});

	if (groups.size === 0) return null;

	const rows = [...groups.values()];

	return (
		<Alert
			severity={rows.some((row) => row.kind === 'LOAD_THERE') ? 'warning' : 'info'}
			sx={{ fontSize: 'support', borderRadius: '6px' }}
		>
			{rows.map((row) => (
				<Typography
					key={`${row.kind}:${row.id}`}
					sx={{ fontSize: 'support' }}
				>
					{`${sentence(row.kind, row.count)} `}
					{row.kind === 'LOAD_THERE' ? (
						<Link
							component={RouterLink}
							to={tactoStartPath(row.id)}
							sx={{ fontWeight: 600 }}
						>
							{row.code}
						</Link>
					) : (
						<strong>{row.code}</strong>
					)}
					.
				</Typography>
			))}
		</Alert>
	);
}
