import { Button, Stack, Typography } from '@mui/material';
import SheetGridGroupRow from '@/components/sheet-grid/SheetGridGroupRow';
import PaddockFemaleRow from './PaddockFemaleRow';
import type { PaddockServiceGroup } from '@/core/service-orders/domain/rules/paddockService';

interface ReleaseBullsBatchRowsProps {
	group: PaddockServiceGroup;
	columns: number;
	served: boolean;
	/** The search, in lower case: it opens the batch on the animals that match. */
	term: string;
	opened: boolean;
	onToggleOpen: () => void;
	onToggleServed: (on: boolean) => void;
	/** «Pasar a Recría» for the heifers of a fattening batch; absent without the permission to transfer. */
	onPassToGrowing?: () => void;
}

/** "Ternera destetada (2), Ternero (1)": who they are, told once per reason. */
const tally = (labels: string[]): string => {
	const counts = new Map<string, number>();
	labels.forEach((label) => counts.set(label, (counts.get(label) ?? 0) + 1));

	return [...counts].map(([label, count]) => `${label} (${count})`).join(', ');
};

/** Males and heifer calves do not keep the batch out: what happens to them is asked with the bulls. */
const askedApartHint = (count: number): string => {
	if (count === 0) return '';

	return count === 1
		? ' Hay 1 que no va al servicio: te preguntamos qué hacer.'
		: ` Hay ${count} que no van al servicio: te preguntamos qué hacer.`;
};

/**
 * A batch of the paddock and, unfolded, its animals. Every head is accounted for: the empty females
 * the bulls serve and the ones left out with why, so its count matches the one of the paddock.
 */
export default function ReleaseBullsBatchRows(props: ReleaseBullsBatchRowsProps) {
	const { group, columns, served, term, opened, onToggleOpen, onToggleServed, onPassToGrowing } = props;
	const canPass = group.passable.length > 0;
	const canServe = group.blockedBy === null && group.empty.length > 0;
	// It can enter whole; the button is for the ones that only want some of its heifers in the service.
	const wholeOnly = canServe && group.entersWhole;
	const open = term !== '' || opened;
	const heads = group.empty.length + group.pregnant.length + group.others.length;
	const leftOut = [...group.pregnant.map(() => 'Preñada'), ...group.others.map((o) => o.reason.label)];

	const animals = [
		...[...group.empty, ...group.pregnant].map((animal) => ({
			animal,
			reason: undefined
		})),
		...group.others
	].filter(({ animal }) => term === '' || (animal.identification ?? animal.label).toLowerCase().includes(term));

	const caption = [
		`${heads} cab.`,
		canServe ? `${group.empty.length} vacía(s)${served ? ' entran' : ''}` : null,
		leftOut.length > 0 ? `${canServe ? `${leftOut.length} no entra(n): ` : ''}${tally(leftOut)}` : null
	]
		.filter(Boolean)
		.join(' · ');

	return (
		<>
			<SheetGridGroupRow
				colSpan={columns}
				name={group.name}
				caption={caption}
				check={{
					checked: served,
					indeterminate: false,
					disabled: !canServe,
					onChange: onToggleServed
				}}
				fold={{
					open,
					disabled: term !== '' || heads === 0,
					onToggle: onToggleOpen
				}}
				trailing={
					(!canServe || wholeOnly) && (
						<Stack
							direction="row"
							spacing={1}
							alignItems="center"
						>
							<Typography
								variant="caption"
								color={wholeOnly ? 'text.secondary' : 'warning.main'}
								sx={{ fontWeight: 600, textAlign: 'right' }}
							>
								{wholeOnly
									? `De Invernada: entra el lote entero.${askedApartHint(group.askedApart)}`
									: (group.blockedBy ?? 'Sin vientres vacíos')}
								{!wholeOnly && canPass && !onPassToGrowing
									? ' Para que entren hay que pasarlas a Recría: lo hace quien tiene permiso de transferencias.'
									: ''}
							</Typography>
							{canPass && onPassToGrowing && (
								<Button
									size="small"
									variant="outlined"
									onClick={onPassToGrowing}
									sx={{ flexShrink: 0, textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
								>
									{wholeOnly ? 'Pasar sólo algunas' : 'Pasar a Recría'}
								</Button>
							)}
						</Stack>
					)
				}
			/>
			{open &&
				animals.map(({ animal, reason }, index) => (
					<PaddockFemaleRow
						key={animal.id}
						index={index}
						female={animal}
						served={served}
						leftOut={reason}
					/>
				))}
		</>
	);
}
