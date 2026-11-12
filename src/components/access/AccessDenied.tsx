import React from 'react';
import { useNavigate } from 'react-router';
import { Box, Button, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCompany } from '@/contexts/CompanyContext';

/**
 * A screen the member's role does not open in the active company: said plainly, instead of an
 * empty list or a generic loading error.
 */
export const AccessDenied: React.FC = () => {
	const navigate = useNavigate();
	const { activeCompanyId, companies } = useCompany();
	const company = companies.find((c) => c.id === activeCompanyId);

	return (
		<Box
			sx={{
				flex: 1,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				textAlign: 'center',
				gap: 1,
				py: 12,
				px: 3
			}}
		>
			<FuseSvgIcon
				size={40}
				color="disabled"
			>
				heroicons-outline:lock-closed
			</FuseSvgIcon>
			<Typography sx={{ fontSize: '1.1rem', fontWeight: 600, mt: 1 }}>No tenés acceso a esta sección</Typography>
			<Typography
				variant="body2"
				color="text.secondary"
				sx={{ maxWidth: 420 }}
			>
				{company?.role_name
					? `Tu rol en ${company.name} es ${company.role_name}. Si necesitás entrar, pedíselo al dueño o al administrador.`
					: 'Si necesitás entrar, pedíselo al dueño o al administrador.'}
			</Typography>
			<Button
				variant="text"
				onClick={() => navigate('/dashboard')}
				sx={{ mt: 1, fontWeight: 600, textTransform: 'none' }}
			>
				Volver al inicio
			</Button>
		</Box>
	);
};

export default AccessDenied;
