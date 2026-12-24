import { useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useCompany } from '@/contexts/CompanyContext';
import FrameMenu from './FrameMenu';
import FrameMenuButton from './FrameMenuButton';

/** The company one works in, and the change to another. */
export default function FrameCompanyMenu() {
	const { activeCompanyId, setActiveCompanyId, companies, loading, error } = useCompany();
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

	if (error) return <Typography sx={{ px: 1, fontSize: 'support' }}>No se pudieron cargar las empresas</Typography>;

	if (loading) return <CircularProgress size={16} color="inherit" sx={{ mx: 2 }} />;

	if (companies.length === 0) return <Typography sx={{ px: 1, fontSize: 'data' }}>Sin empresas</Typography>;

	const name = companies.find((company) => company.id === activeCompanyId)?.name ?? 'Seleccionar empresa';

	return (
		<>
			<FrameMenuButton
				id="company-selector-button"
				label={`Empresa: ${name}. Cambiar de empresa`}
				open={Boolean(anchorEl)}
				onClick={(event) => setAnchorEl(event.currentTarget)}
			>
				{name}
			</FrameMenuButton>
			<FrameMenu
				id="company-menu"
				labelledBy="company-selector-button"
				anchorEl={anchorEl}
				onClose={() => setAnchorEl(null)}
				options={companies.map((company) => ({
					id: String(company.id),
					selected: company.id === activeCompanyId,
					onSelect: () => setActiveCompanyId(company.id),
					label: (
						<Box>
							{company.name}
							{company.renspa && (
								<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>{company.renspa}</Typography>
							)}
						</Box>
					)
				}))}
			/>
		</>
	);
}
