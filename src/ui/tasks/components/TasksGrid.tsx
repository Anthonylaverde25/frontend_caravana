import { Chip, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import type { CompanyTask } from '@/features/tasks/types';
import { formatDay, urgencyOf } from './taskFormat';

interface TasksGridProps {
	tasks: CompanyTask[];
	onEdit: (task: CompanyTask) => void;
}

const COLUMNS = 6;

/** One row per task, most urgent first. */
export default function TasksGrid({ tasks, onEdit }: TasksGridProps) {
	const { headSx, indexSx, textCellSx } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={860}
			maxHeight={{ xs: 560, lg: 'calc(100vh - 300px)' }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={headSx}>Tarea</TableCell>
					<TableCell sx={{ ...headSx, width: 130 }}>Urgencia</TableCell>
					<TableCell sx={{ ...headSx, width: 200 }}>Responsable</TableCell>
					<TableCell sx={{ ...headSx, width: 130 }}>Programada</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{tasks.length === 0 && <SheetGridEmptyRow colSpan={COLUMNS}>Sin tareas.</SheetGridEmptyRow>}
				{tasks.map((task, index) => {
					const urgency = urgencyOf(task.urgency);

					return (
						<TableRow
							key={task.id}
							hover
						>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<TableCell sx={{ ...textCellSx, whiteSpace: 'pre-line' }}>{task.description}</TableCell>
							<TableCell sx={textCellSx}>
								<Chip
									size="small"
									variant="outlined"
									color={urgency.color}
									label={urgency.label}
									sx={{ height: 20, fontSize: '0.7rem' }}
								/>
							</TableCell>
							<TableCell sx={{ ...textCellSx, color: task.assignee ? 'text.primary' : 'text.secondary' }}>
								{task.assignee?.name ?? 'Sin asignar'}
							</TableCell>
							<TableCell sx={textCellSx}>{formatDay(task.scheduled_for)}</TableCell>
							<SheetGridStatusCell>
								<RowActionsMenu actions={[{ label: 'Editar', onClick: () => onEdit(task) }]} />
							</SheetGridStatusCell>
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
}
