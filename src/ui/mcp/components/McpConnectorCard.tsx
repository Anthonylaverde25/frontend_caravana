import { Box, Stack, Typography } from '@mui/material';
import CopyableValue from './CopyableValue';

const STEPS = [
	'En Claude abrí Configuración → Conectores → Agregar conector personalizado, o el equivalente en Gemini.',
	'Pegá esta dirección. Se abre esta aplicación para que elijas la empresa y autorices el acceso; no se copia ningún token a mano.'
];

/**
 * The recommended way in: add the establishment as a custom connector in Claude or Gemini. The
 * client then opens this system's consent screen (OAuth); no token is copied by hand. Drawn as a
 * section of the sheet (steps, then the address), closed by a hairline, not as a card.
 */
export default function McpConnectorCard({ serverUrl }: { serverUrl: string }) {
	return (
		<Stack
			component="section"
			aria-labelledby="mcp-connector"
			spacing={2}
			sx={{ pb: 3, borderBottom: 1, borderColor: 'divider' }}
		>
			<Stack
				direction="row"
				spacing={1.25}
				alignItems="center"
			>
				<Typography
					component="h3"
					id="mcp-connector"
					sx={{ fontWeight: 700, fontSize: '1rem' }}
				>
					Agregar como conector
				</Typography>
				<Box
					component="span"
					sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'success.dark', bgcolor: 'rgba(30, 107, 58, 0.1)', borderRadius: '12px', px: 1, py: 0.25 }}
				>
					Recomendado
				</Box>
			</Stack>

			<Box
				component="ol"
				sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2, columnGap: 4 }}
			>
				{STEPS.map((step, index) => (
					<Box
						component="li"
						key={step}
						sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', fontSize: '0.875rem' }}
					>
						<Box
							component="span"
							sx={(theme) => ({
								width: 24,
								height: 24,
								borderRadius: '12px',
								flexShrink: 0,
								display: 'inline-flex',
								alignItems: 'center',
								justifyContent: 'center',
								fontSize: '0.75rem',
								fontWeight: 700,
								color: 'primary.main',
								bgcolor: `${theme.palette.primary.main}1A`
							})}
						>
							{index + 1}
						</Box>
						{step}
					</Box>
				))}
			</Box>

			<Stack
				spacing={0.75}
				sx={{ maxWidth: 560 }}
			>
				<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>Dirección del servidor</Typography>
				<CopyableValue value={serverUrl} />
			</Stack>
		</Stack>
	);
}
