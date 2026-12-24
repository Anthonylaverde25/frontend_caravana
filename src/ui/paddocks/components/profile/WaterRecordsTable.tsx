import { Box, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import ResponsiveTableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import { lastRowSx, lineCellSx, lineDetailSx, lineHeadSx } from './lineTableSx';
import { WATER_RECORD_LABEL, type WaterRecord } from './waterRecords';

const fromTabletSx = { display: { xs: 'none', sm: 'table-cell' } } as const;

interface WaterRecordsTableProps {
	records: WaterRecord[];
	/** Null without permission. */
	onAct: ((step: 'correct' | 'remove', record: WaterRecord) => void) | null;
}

/** The records of the water, a line each; on a phone what it is goes under its day, and the table still fits. */
export default function WaterRecordsTable({ records, onAct }: WaterRecordsTableProps) {
	return (
		<ResponsiveTableContainer phoneLayout="scroll">
			<Table aria-label="Registros de agua">
				<TableHead>
					<TableRow>
						<TableCell sx={{ ...lineHeadSx, width: { xs: 112, sm: '14%' } }}>Fecha</TableCell>
						<TableCell sx={{ ...lineHeadSx, ...fromTabletSx, width: '15%' }}>Tipo</TableCell>
						<TableCell sx={{ ...lineHeadSx, width: { sm: '15%' } }}>Medida</TableCell>
						<TableCell sx={lineHeadSx}>Cambio o duración</TableCell>
						<TableCell sx={{ ...lineHeadSx, ...fromTabletSx, width: '28%' }}>Observaciones</TableCell>
						<TableCell sx={{ ...lineHeadSx, width: 56 }} />
					</TableRow>
				</TableHead>
				<TableBody sx={lastRowSx}>
					{records.map((record) => (
						<TableRow
							key={record.key}
							hover
						>
							<TableCell sx={lineCellSx}>
								{formatDate(record.day)}
								<Box sx={{ display: { sm: 'none' }, color: 'text.secondary' }}>
									{WATER_RECORD_LABEL[record.kind]}
								</Box>
							</TableCell>
							<TableCell sx={{ ...lineCellSx, ...fromTabletSx }}>
								{WATER_RECORD_LABEL[record.kind]}
							</TableCell>
							<TableCell sx={{ ...lineCellSx, fontWeight: 600 }}>{record.value}</TableCell>
							<TableCell sx={lineCellSx}>
								{record.detail}
								{record.notes && (
									<Box
										component="span"
										sx={{ ...lineDetailSx, display: { xs: 'block', sm: 'none' } }}
									>
										{record.notes}
									</Box>
								)}
							</TableCell>
							<TableCell sx={{ ...lineCellSx, ...fromTabletSx, color: 'text.secondary' }}>
								{record.notes}
							</TableCell>
							<TableCell
								sx={{ ...lineCellSx, py: 0.75 }}
								align="right"
							>
								{onAct && (
									<RowActionsMenu
										actions={[
											{ label: 'Corregir', onClick: () => onAct('correct', record) },
											{ label: 'Borrar', onClick: () => onAct('remove', record) }
										]}
									/>
								)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</ResponsiveTableContainer>
	);
}
