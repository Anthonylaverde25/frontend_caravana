import { Box, Stack, Typography } from '@mui/material';
import { categoryTitle, sexBreakdown } from '@/core/batches/domain/rules/categorySexes';
import type { PaddockCategoryWeight, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import {
	categoryAveragesLabel,
	formatDate,
	formatHa,
	PADDOCK_KIND_LABEL,
	sinceLabel,
	weighedCategories
} from '@/core/paddocks/domain/rules/paddockRules';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import ServiceIncidentCard from '@/ui/gestation/components/service-incidents/ServiceIncidentCard';
import SheetHeader from '../SheetHeader';
import SheetStatStrip, { SheetStat } from '../SheetStatStrip';
import { kgLabel } from '../navigatorFormat';
import PaddockSheetActions from './PaddockSheetActions';
import PaddockSheetBatches from './PaddockSheetBatches';
import PaddockSheetMovements from './PaddockSheetMovements';
import type { HerdNavigatorActions } from '../../../hooks/useHerdNavigatorActions';

interface PaddockSheetProps {
	paddock: PaddockOccupancy;
	activityOf: (batchId: number) => string | null;
	canMove: boolean;
	canStartService: boolean;
	actions: HerdNavigatorActions;
	onOpenBatch: (batchId: number) => void;
}

const sectionTitleSx = { px: 3, pt: 2.25, pb: 1, fontSize: '0.9rem', fontWeight: 700 } as const;

/** One category needs no figure beside its name, unless it is told per sex. */
function singleCategoryHint(categories: PaddockCategoryWeight[]): string {
	if (categories.length === 0) return 'sin pesadas';

	return sexBreakdown(categories[0]).length > 0 ? categoryAveragesLabel(categories) : categoryTitle(categories[0]);
}

function paddockStats(p: PaddockOccupancy): SheetStat[] {
	const area = formatHa(p.areaHa);

	if (!p.isOccupied) {
		return [
			{ label: 'Cabezas', value: '0', hint: 'sin lotes' },
			{ label: 'Superficie', value: area ?? '—', hint: PADDOCK_KIND_LABEL[p.kind] },
			{
				label: 'Descanso',
				value: p.daysResting !== null ? sinceLabel(p.daysResting) : '—',
				hint: p.lastLeftOn ? `desde el ${formatDate(p.lastLeftOn)}` : 'sin uso registrado'
			}
		];
	}

	// Never one average over the whole paddock: one per category weighed.
	const categories = weighedCategories(p);
	const weight: SheetStat =
		categories.length > 1
			? {
					label: 'Peso por categoría',
					value: `${categories.length} categorías`,
					hint: categoryAveragesLabel(categories)
				}
			: {
					label: 'Peso promedio',
					value:
						categories.length === 1
							? `${Math.round(categories[0].averageKg ?? 0).toLocaleString('es-AR')} kg/cab`
							: '—',
					hint: singleCategoryHint(categories)
				};
	return [
		{
			label: 'Cabezas',
			value: p.heads.toLocaleString('es-AR'),
			// Bulls are counted where they serve: «+2 toros» here, «−4 sirviendo afuera» where their batch is.
			hint: [
				...p.batches.map((b) => `${b.name} ${b.heads}`),
				...(p.bullsServingHere.length > 0 ? [`+${p.bullsServingHere.length} toros en servicio`] : []),
				...(p.bullsServingAway.length > 0 ? [`−${p.bullsServingAway.length} sirviendo afuera`] : [])
			].join(' · ')
		},
		{
			label: 'Kg en pie',
			value: kgLabel(p.totalKg),
			hint: p.batches.length > 1 ? `suma de los ${p.batches.length} lotes` : null
		},
		weight,
		...(p.headsPerHa !== null
			? [{ label: 'Carga', value: `${p.headsPerHa.toLocaleString('es-AR')} cab/ha`, hint: area }]
			: []),
		{
			label: 'Ocupación',
			value: sinceLabel(p.daysOccupied ?? 0),
			hint: p.occupiedSince ? `desde el ${formatDate(p.occupiedSince)}` : null
		}
	];
}

/** The paddock as a whole: where the bulls are let out and where every batch rotates at once. */
export function PaddockSheet({
	paddock,
	activityOf,
	canMove,
	canStartService,
	actions,
	onOpenBatch
}: PaddockSheetProps) {
	const canWeigh = useCan()(Permission.HERD_WEIGHINGS_WRITE);
	const area = formatHa(paddock.areaHa);
	const subtitle = paddock.isOccupied
		? [
				area,
				`ocupado desde el ${formatDate(paddock.occupiedSince)}`,
				`${paddock.batches.length} ${paddock.batches.length === 1 ? 'lote' : 'lotes'}`,
				paddock.service ? null : 'sin servicio en curso'
			]
		: [
				area,
				paddock.daysResting !== null ? `descansa hace ${sinceLabel(paddock.daysResting)}` : 'sin uso registrado'
			];

	return (
		<Box>
			<SheetHeader
				overline={
					<Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>
						{PADDOCK_KIND_LABEL[paddock.kind]}
					</Typography>
				}
				title={paddock.name}
				subtitle={subtitle.filter(Boolean).join(' · ')}
				actions={
					<PaddockSheetActions
						paddock={paddock}
						canMove={canMove}
						canStartService={canStartService}
						onRelease={() => actions.releaseBulls(paddock)}
						onRotate={() => actions.rotate(paddock)}
						onWeigh={canWeigh ? () => actions.weighPaddock(paddock) : undefined}
						onOpenServiceOrder={actions.openServiceOrder}
					/>
				}
			/>
			<SheetStatStrip stats={paddockStats(paddock)} />
			{paddock.openIncidents.length > 0 && (
				<Stack
					spacing={1}
					sx={{ px: 3, pt: 2 }}
				>
					{paddock.openIncidents.map((incident) => (
						<ServiceIncidentCard
							key={incident.id}
							incident={incident}
							readOnly={!canMove}
						/>
					))}
				</Stack>
			)}
			<Typography
				component="h3"
				sx={sectionTitleSx}
			>
				{`Lotes en este potrero · ${paddock.batches.length}`}
			</Typography>
			{paddock.batches.length > 0 ? (
				<PaddockSheetBatches
					batches={paddock.batches}
					activityOf={activityOf}
					canMove={canMove}
					onOpen={onOpenBatch}
					onMove={(b) =>
						actions.move({
							id: b.id,
							name: b.name,
							currentPaddock: { id: paddock.id, name: paddock.name, kind: paddock.kind, since: b.since }
						})
					}
				/>
			) : (
				<Typography sx={{ px: 3, fontSize: '0.82rem', color: 'text.secondary' }}>
					El potrero está descansando. Para traer un lote, usá «Mover de potrero» desde su hoja.
				</Typography>
			)}
			<Typography
				component="h3"
				sx={{ ...sectionTitleSx, pt: 3 }}
			>
				Movimientos del potrero
			</Typography>
			<PaddockSheetMovements paddockId={paddock.id} />
		</Box>
	);
}

export default PaddockSheet;
