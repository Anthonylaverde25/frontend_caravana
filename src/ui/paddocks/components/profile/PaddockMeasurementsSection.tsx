import type { ReactNode } from 'react';
import { Skeleton, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import { lineCellSx, lineHeadSx } from './lineTableSx';
import PaddockLandSection, { LandEmpty, LandTable } from './PaddockLandSection';
import TextAction from './TextAction';

export interface MeasurementRow {
	id: number;
	day: string;
	value: string;
	/** What is read from the value: its change, or the range it falls in. */
	reading: string | null;
	notes: string | null;
}

interface PaddockMeasurementsSectionProps {
	title: string;
	valueLabel: string;
	readingLabel: string;
	recordLabel: string;
	rows: MeasurementRow[];
	isLoading: boolean;
	isError: boolean;
	canWrite: boolean;
	onRecord: () => void;
	onCorrect: (id: number) => void;
	onRemove: (id: number) => void;
	/** Under the table. */
	children?: ReactNode;
}

/** One kind of measure of the water table: every one recorded, newest first, with its actions. */
export default function PaddockMeasurementsSection(props: PaddockMeasurementsSectionProps) {
	const { title, valueLabel, readingLabel, recordLabel, rows, isLoading, isError, canWrite, children } = props;
	const { onRecord, onCorrect, onRemove } = props;

	return (
		<PaddockLandSection
			title={title}
			actions={canWrite && <TextAction onClick={onRecord}>{recordLabel}</TextAction>}
		>
			{isLoading ? (
				<Skeleton
					variant="rounded"
					height={120}
				/>
			) : rows.length === 0 ? (
				<LandEmpty>{isError ? 'No se pudieron cargar las mediciones.' : 'Sin mediciones cargadas.'}</LandEmpty>
			) : (
				<LandTable minWidth={560}>
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...lineHeadSx, width: 120 }}>Fecha</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 120 }}>{valueLabel}</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 180 }}>{readingLabel}</TableCell>
							<TableCell sx={lineHeadSx}>Observaciones</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 48 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{rows.map((row) => (
							<TableRow key={row.id}>
								<TableCell sx={lineCellSx}>{formatDate(row.day)}</TableCell>
								<TableCell sx={{ ...lineCellSx, fontWeight: 600 }}>{row.value}</TableCell>
								<TableCell sx={{ ...lineCellSx, color: 'text.secondary' }}>
									{row.reading ?? EMPTY_VALUE}
								</TableCell>
								<TableCell sx={{ ...lineCellSx, color: 'text.secondary' }}>
									{row.notes ?? EMPTY_VALUE}
								</TableCell>
								<TableCell
									sx={{ ...lineCellSx, py: 0.75 }}
									align="right"
								>
									{canWrite && (
										<RowActionsMenu
											actions={[
												{ label: 'Corregir', onClick: () => onCorrect(row.id) },
												{ label: 'Borrar', onClick: () => onRemove(row.id) }
											]}
										/>
									)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</LandTable>
			)}
			{children}
		</PaddockLandSection>
	);
}
