import { Alert, CircularProgress, Stack } from '@mui/material';
import { useCompanyEmployees } from '@/features/employees/hooks/useCompanyEmployees';
import SettingsSection from '../SettingsSection';
import EmployeesGrid from './staff/EmployeesGrid';

/**
 * "Personal": the people who work for the active company. Every user of the staff is an employee
 * (created with the account); an employee without access is staff that does not enter the system.
 */
export default function StaffSection() {
	const { data = [], isLoading, isError } = useCompanyEmployees();

	return (
		<SettingsSection id="staff">
			<Stack spacing={2}>
				<Alert
					severity="info"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					Al sumar un usuario en "Usuarios y permisos" se lo carga también como empleado. Los veterinarios no
					son personal de la empresa: se gestionan desde Sanidad.
				</Alert>
				{isLoading ? (
					<CircularProgress
						size={28}
						sx={{ alignSelf: 'center', my: 6 }}
					/>
				) : isError ? (
					<Alert
						severity="error"
						sx={{ borderRadius: '6px' }}
					>
						No se pudo cargar el personal.
					</Alert>
				) : (
					<EmployeesGrid employees={data} />
				)}
			</Stack>
		</SettingsSection>
	);
}
