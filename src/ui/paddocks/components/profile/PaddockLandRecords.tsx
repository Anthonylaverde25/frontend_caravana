import { useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { joinWords } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockCovers } from '@/features/paddocks/hooks/usePaddockCovers';
import { usePaddockWaterloggings } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { usePaddockWaterTable } from '@/features/paddocks/hooks/usePaddockWaterTable';
import { usePaddockWaterTableSalinity } from '@/features/paddocks/hooks/usePaddockWaterTableSalinity';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import LandUsesTable from './LandUsesTable';
import { GUTTER } from './lineTableSx';
import ProfileSection from './ProfileSection';
import SegmentedFilter from './SegmentedFilter';
import TextAction from './TextAction';
import WaterRecordDialogs, { type MeasureRequest } from './WaterRecordDialogs';
import { WATER_RECORD_LABEL, waterRecords, type WaterRecord, type WaterRecordKind } from './waterRecords';
import WaterRecordsTable from './WaterRecordsTable';

/** What fits on sight; the rest on demand. */
const SHOWN = 8;
const KINDS: WaterRecordKind[] = ['FLOOD', 'DEPTH', 'SALINITY'];

type Choice = WaterRecordKind | 'WATER' | 'USE';

interface PaddockLandRecordsProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
	onRecordWater: (request: WaterloggingRequest) => void;
}

/** «Registros»: everything recorded about the land and its water on one table, one filter to choose which. */
export default function PaddockLandRecords({ paddock, canWrite, onRecordWater }: PaddockLandRecordsProps) {
	const floods = usePaddockWaterloggings(paddock.id);
	const depths = usePaddockWaterTable(paddock.id);
	const salinities = usePaddockWaterTableSalinity(paddock.id);
	const uses = usePaddockCovers(paddock.id);
	const [chosen, setChosen] = useState<Choice>('WATER');
	const [showAll, setShowAll] = useState(false);
	const [measure, setMeasure] = useState<MeasureRequest | null>(null);

	const covers = uses.data ?? [];
	const water = waterRecords(floods.data ?? [], depths.data ?? [], salinities.data?.samples ?? [], paddock.areaHa);
	const count = (kind: WaterRecordKind) => water.filter((r) => r.kind === kind).length;
	const kinds = KINDS.filter((kind) => count(kind) > 0);
	const options: { value: Choice; label: string }[] = [
		...(kinds.length > 1 ? [{ value: 'WATER' as const, label: `Toda el agua ${water.length}` }] : []),
		...kinds.map((kind) => ({ value: kind, label: `${WATER_RECORD_LABEL[kind]} ${count(kind)}` })),
		...(covers.length > 0 ? [{ value: 'USE' as const, label: `Uso del suelo ${covers.length}` }] : [])
	];
	// Taking out the last record of a kind leaves nothing to choose it by.
	const choice = options.find(({ value }) => value === chosen)?.value ?? options[0]?.value;
	const records = choice === 'WATER' ? water : water.filter((r) => r.kind === choice);
	const total = choice === 'USE' ? covers.length : records.length;
	const limit = showAll ? total : SHOWN;
	const failed = [
		floods.isError && 'los anegamientos',
		depths.isError && 'las mediciones de napa',
		salinities.isError && 'las de salinidad',
		uses.isError && 'los usos del suelo'
	].filter(Boolean) as string[];

	const act = (step: 'correct' | 'remove', record: WaterRecord) =>
		record.kind === 'FLOOD' ? onRecordWater({ paddock, step, water: record.source }) : setMeasure({ step, record });

	const loading = floods.isLoading || depths.isLoading || salinities.isLoading || uses.isLoading;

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
			{!loading && total === 0 && failed.length === 0 && (
				<Typography sx={{ px: GUTTER, pb: 2.5, fontSize: '0.875rem', color: 'text.secondary' }}>
					Todavía no hay nada cargado.
				</Typography>
			)}
			{!loading && total > 0 && (
				<>
					{choice === 'USE' ? (
						<LandUsesTable
							covers={covers.slice(0, limit)}
							all={covers}
							canWrite={canWrite}
						/>
					) : (
						<WaterRecordsTable
							records={records.slice(0, limit)}
							onAct={canWrite ? act : null}
						/>
					)}
					<Box
						sx={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
							minHeight: 48,
							px: GUTTER,
							borderTop: 1,
							borderColor: 'divider',
							fontSize: '0.8125rem',
							color: 'text.secondary'
						}}
					>
						{`Se ven ${Math.min(limit, total)} de ${total}`}
						{total > limit && <TextAction onClick={() => setShowAll(true)}>Ver todos</TextAction>}
					</Box>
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
