import { useState } from 'react';
import { Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import SameDaySplitQuestion from './SameDaySplitQuestion';

interface SplitBullsFieldProps {
	moves: PaddockMove[];
	/** Whether the bulls go with the batches: only then do the services split up. */
	bullsGo: boolean;
	/** null: each order keeps its own bulls. */
	value: number[] | null;
	onChange: (bullIds: number[] | null) => void;
	/** A juntada that began the day of the move: whether they were together at all (null: not answered). */
	together: boolean | null;
	onTogetherChange: (together: boolean) => void;
}

const tags = (bulls: { tag: string }[]) => (bulls.length > 0 ? bulls.map((b) => b.tag).join(', ') : 'ningún toro');

/**
 * Two services that shared a paddock split up: the summary says which bulls go with the batches and
 * which stay (each order its own). Only when it was different in the field, «Cambiar» lets the user
 * mark the bulls that went.
 */
export default function SplitBullsField({ moves, bullsGo, value, onChange, together, onTogetherChange }: SplitBullsFieldProps) {
	const [editing, setEditing] = useState(false);
	const service = moves.find((m) => m.service && m.service.separation.length > 0)?.service;

	if (!bullsGo || !service) return null;

	const side = service.separation[0];
	const all = [...side.ownBulls, ...service.separation.flatMap((s) => s.otherBulls)];
	const going = value ?? side.ownBulls.map((b) => b.id);
	const goingBulls = all.filter((b) => going.includes(b.id));
	const stayingBulls = all.filter((b) => !going.includes(b.id));
	const names = moves.map((m) => m.batch.name).join(', ');
	const from = moves[0]?.from?.paddockName ?? 'el potrero';
	const sameDay = service.separation.filter((s) => s.sameDay);
	// A loading mistake: they were never together, so no bull changes rodeo.
	const loadError = together === false && sameDay.length === service.separation.length;

	const toggle = (id: number, checked: boolean) => {
		const next = checked ? [...going, id] : going.filter((g) => g !== id);
		const own = side.ownBulls.map((b) => b.id);
		const isDefault = next.length === own.length && own.every((o) => next.includes(o));
		onChange(isDefault ? null : next);
	};

	return (
		<Stack sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}>
			<Typography
				sx={{ fontSize: 'data', fontWeight: 600 }}
			>{`Se separan ${service.code} y ${side.code}`}</Typography>
			{sameDay.length > 0 && (
				<SameDaySplitQuestion
					codes={[service.code, ...sameDay.map((s) => s.code)]}
					date={moves[0]?.date ?? ''}
					value={together}
					onChange={(answer) => {
						onTogetherChange(answer);
						if (!answer) onChange(null);
					}}
				/>
			)}
			{!loadError && (
				<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
					{`Van con ${names}: ${tags(goingBulls)}. En ${from} quedan los de ${side.code}: ${tags(stayingBulls)}.`}
				</Typography>
			)}
			{loadError ? null : editing ? (
				<Stack sx={{ mt: 0.5 }}>
					<Typography
						sx={{ fontSize: 'support', fontWeight: 600 }}
					>{`Marcá los toros que fueron con ${names}:`}</Typography>
					{all.map((b) => (
						<FormControlLabel
							key={b.id}
							control={
								<Checkbox
									size="small"
									checked={going.includes(b.id)}
									onChange={(e) => toggle(b.id, e.target.checked)}
								/>
							}
							label={
								<Typography sx={{ fontSize: 'support', fontVariantNumeric: 'tabular-nums' }}>
									{`${b.tag} · ${side.ownBulls.some((o) => o.id === b.id) ? service.code : side.code}`}
								</Typography>
							}
						/>
					))}
				</Stack>
			) : (
				<Button
					variant="text"
					size="small"
					onClick={() => setEditing(true)}
					sx={{ alignSelf: 'flex-start', fontWeight: 600, textTransform: 'none', px: 0 }}
				>
					Cambiar
				</Button>
			)}
		</Stack>
	);
}
