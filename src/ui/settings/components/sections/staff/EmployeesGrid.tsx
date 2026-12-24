import { TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import type { CompanyEmployee } from '@/features/employees/types';

interface EmployeesGridProps {
	employees: CompanyEmployee[];
}

const COLUMNS = 5;

/** One row per employee, by last name. The access columns stay empty for staff without a user. */
export default function EmployeesGrid({ employees }: EmployeesGridProps) {
	const { headSx, indexSx, textCellSx } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={760}
			maxHeight={{ xs: 520, lg: 'calc(var(--page-height, 100vh) - 340px)' }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={headSx}>Apellido y nombre</TableCell>
					<TableCell sx={{ ...headSx, width: 180 }}>Teléfono</TableCell>
					<TableCell sx={{ ...headSx, width: 240 }}>Usuario</TableCell>
					<TableCell sx={{ ...headSx, width: 140 }}>Rol</TableCell>
				</TableRow>
			</TableHead>
			<TableBody>
				{employees.length === 0 && <SheetGridEmptyRow colSpan={COLUMNS}>Sin empleados.</SheetGridEmptyRow>}
				{employees.map((employee, index) => (
					<TableRow
						key={employee.id}
						hover
					>
						<TableCell sx={indexSx}>{index + 1}</TableCell>
						<TableCell sx={textCellSx}>
							<strong>{employee.last_name}</strong>, {employee.first_name}
						</TableCell>
						<TableCell sx={textCellSx}>{employee.phone}</TableCell>
						<TableCell sx={{ ...textCellSx, color: employee.access ? 'text.primary' : 'text.secondary' }}>
							{employee.access?.email ?? 'Sin acceso'}
						</TableCell>
						<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{employee.access?.role.name ?? '—'}</TableCell>
					</TableRow>
				))}
			</TableBody>
		</SheetGrid>
	);
}
