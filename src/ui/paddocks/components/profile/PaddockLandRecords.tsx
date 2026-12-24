import { useState } from 'react';
import { Skeleton, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { joinWords } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockWaterloggings } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { usePaddockWaterTable } from '@/features/paddocks/hooks/usePaddockWaterTable';
import { usePaddockWaterTableSalinity } from '@/features/paddocks/hooks/usePaddockWaterTableSalinity';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import { GUTTER } from './lineTableSx';
import ProfileSection from './ProfileSection';
import SegmentedFilter from './SegmentedFilter';
import ShownOfTotal from './ShownOfTotal';
import WaterRecordDialogs, { type MeasureRequest } from './WaterRecordDialogs';
import { WATER_RECORD_LABEL, waterRecords, type WaterRecord, type WaterRecordKind } from './waterRecords';
import WaterRecordsTable from './WaterRecordsTable';

/** What fits on sight; the rest on demand. */
const SHOWN = 8;
const KINDS: WaterRecordKind[] = ['FLOOD', 'DEPTH', 'SALINITY'];

type Choice = WaterRecordKind | 'WATER';

interface PaddockLandRecordsProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
	onRecordWater: (request: WaterloggingRequest) => void;
}

/** «Registros»: everything recorded about the water on one table, one filter to choose which. */
export default function PaddockLandRecords({ paddock, canWrite, onRecordWater }: PaddockLandRecordsProps) {
	const floods = usePaddockWaterloggings(paddock.id);
	const depths = usePaddockWaterTable(paddock.id);
	const salinities = usePaddockWaterTableSalinity(paddock.id);
	const [chosen, setChosen] = useState<Choice>('WATER');
	const [showAll, setShowAll] = useState(false);
	const [measure, setMeasure] = useState<MeasureRequest | null>(null);

	const water = waterRecords(floods.data ?? [], depths.data ?? [], salinities.data?.samples ?? [], paddock.areaHa);
	const count = (kind: WaterRecordKind) => water.filter((r) => r.kind === kind).length;
	const kinds = KINDS.filter((kind) => count(kind) > 0);
	const options: { value: Choice; label: string }[] = [
		...(kinds.length > 1 ? [{ value: 'WATER' as const, label: `Toda el agua ${water.length}` }] : []),
		...kinds.map((kind) => ({ value: kind, label: `${WATER_RECORD_LABEL[kind]} ${count(kind)}` }))
	];
	// Taking out the last record of a kind leaves nothing to choose it by.
	const choice = options.find(({ value }) => value === chosen)?.value ?? options[0]?.value;
	const records = choice === 'WATER' ? water : water.filter((r) => r.kind === choice);
	const limit = showAll ? records.length : SHOWN;
	const failed = [
		floods.isError && 'los anegamientos',
		depths.isError && 'las mediciones de napa',
		salinities.isError && 'las de salinidad'
	].filter(Boolean) as string[];

	const act = (step: 'correct' | 'remove', record: WaterRecord) =>
		record.kind === 'FLOOD' ? onRecordWater({ paddock, step, water: record.source }) : setMeasure({ step, record });

	const loading = floods.isLoading || depths.isLoading || salinities.isLoading;

	return (
		<ProfileSection
			flush
			title="Registros"
			actions={
				!loading &&
				options.length > 1 && (
					<SegmentedFilter<Choice>
						label="Qué registros ver"
						value={choice}
						options={options}
						onChange={(next) => {
							setChosen(next);
							setShowAll(false);
						}}
					/>
				)
			}
		>
			{loading && (
				<Skeleton
					variant="rounded"
					height={200}
					sx={{ mx: GUTTER, mb: 2.5 }}
				/>
			)}
			{failed.length > 0 && (
				<Typography
					color="error"
					sx={{ px: GUTTER, pb: 1.5, fontSize: '0.875rem' }}
				>
					{`No se pudieron cargar ${joinWords(failed)}.`}
				</Typography>
			)}
			{!loading && records.length === 0 && failed.length === 0 && (
				<Typography sx={{ px: GUTTER, pb: 2.5, fontSize: '0.875rem', color: 'text.secondary' }}>
					Todavía no hay registros de agua.
				</Typography>
			)}
			{!loading && records.length > 0 && (
				<>
					<WaterRecordsTable
						records={records.slice(0, limit)}
						onAct={canWrite ? act : null}
					/>
					<ShownOfTotal
						shown={Math.min(limit, records.length)}
						total={records.length}
						onShowAll={() => setShowAll(true)}
					/>
				</>
			)}
			{measure && (
				<WaterRecordDialogs
					paddock={paddock}
					request={measure}
					onClose={() => setMeasure(null)}
				/>
			)}
		</ProfileSection>
	);
}
