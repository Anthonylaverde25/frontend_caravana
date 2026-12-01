import { Alert, Avatar, Box, Chip, Paper, Stack, Typography, useTheme } from '@mui/material';
import { formatInbreedingValue, type PedigreeResponse } from '@/core/genetics';
import { formatNodeTag, getRiskPalette, getVitalStatusBadge } from '../pedigreeRiskTheme';

interface BracketDiagnosticBannerProps {
	pedigree: PedigreeResponse;
	onSelectCaravan?: (id: number) => void;
}

export default function BracketDiagnosticBanner({
	pedigree,
	onSelectCaravan,
}: BracketDiagnosticBannerProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const { animal, inbreeding, completeness, bloodline, pending_paternity } = pedigree;
	const palette = getRiskPalette(inbreeding.risk, isDark);
	const isMale = animal.sex === 'M';
	const vitalBadge = getVitalStatusBadge(animal.status);
	const fxText = formatInbreedingValue(
		inbreeding.f,
		inbreeding.risk,
		pending_paternity?.f_min,
		pending_paternity?.f_max
	);

	return (
		<Stack spacing={1.5} sx={{ mb: 2.5 }}>
			<Paper
				elevation={0}
				sx={{
					p: 2.5,
					borderRadius: '6px',
					border: '1.5px solid',
					borderColor: palette.solidBg,
					bgcolor: palette.bg,
				}}
			>
				<Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems={{ xs: 'flex-start', md: 'center' }} justifyContent="space-between">
					<Stack direction="row" spacing={2} alignItems="center">
						<Avatar
							sx={{
								width: 50,
								height: 50,
								bgcolor: palette.solidBg,
								color: '#ffffff',
								fontWeight: 900,
								fontSize: '1.35rem',
								borderRadius: '6px',
							}}
						>
							{isMale ? '♂' : '♀'}
						</Avatar>

						<Box>
							<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
								<Typography variant="h6" sx={{ fontFamily: 'monospace', fontWeight: 900 }}>
									{formatNodeTag(animal.identification, animal.label)}
								</Typography>
								<Chip
									size="small"
									label={inbreeding.risk_label || `${fxText}`}
									sx={{ fontWeight: 900, fontSize: '0.7rem', bgcolor: palette.solidBg, color: '#ffffff', borderRadius: '4px' }}
								/>
								{vitalBadge && (
									<Chip size="small" label={vitalBadge.label} color={vitalBadge.color} variant="outlined" sx={{ fontWeight: 700, fontSize: '0.68rem' }} />
								)}
							</Stack>

							<Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.4, fontWeight: 500 }}>
								{inbreeding.risk === 'UNKNOWN'
									? 'Pedigrí insuficiente para calcular Fx (falta al menos un progenitor conocido). No se asume exogamia.'
									: inbreeding.risk === 'PENDING_PATERNITY'
									? `Paternidad pendiente de confirmación. Rango estimado según toros candidatos: ${fxText}.`
									: `Coeficiente Fx: ${fxText}${inbreeding.is_lower_bound ? ' (cota inferior)' : ''} · Completitud 5G: ${completeness.index_5g}% · Sangre conocida: ${bloodline.known_blood_pct}%`}
							</Typography>
						</Box>
					</Stack>

					<Paper
						elevation={0}
						sx={{
							p: 1.5,
							borderRadius: '4px',
							border: '1px solid',
							borderColor: 'divider',
							bgcolor: isDark ? 'background.paper' : '#ffffff',
							minWidth: 260,
						}}
					>
						<Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary', display: 'block', fontSize: '0.62rem' }}>
							Dictamen de Manejo:
						</Typography>
						<Typography
							variant="body2"
							sx={{
								fontWeight: 800,
								color: inbreeding.risk === 'CRITICAL' || inbreeding.risk === 'HIGH' ? 'error.main' : inbreeding.risk === 'UNKNOWN' || inbreeding.risk === 'PENDING_PATERNITY' ? 'text.primary' : 'success.main',
								mt: 0.2,
								fontSize: '0.8rem',
							}}
						>
							{inbreeding.field_action}
						</Typography>
					</Paper>
				</Stack>
			</Paper>

			{bloodline.has_cross_company_parent && (
				<Alert severity="info" sx={{ borderRadius: '6px', fontSize: '0.8rem', py: 0.5 }}>
					Uno de los progenitores pertenece a otra empresa del grupo y se muestra como origen desconocido por aislamiento multiempresa.
				</Alert>
			)}

			{pending_paternity && (
				<Alert severity="info" sx={{ borderRadius: '6px', fontSize: '0.8rem' }}>
					<Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.5 }}>
						Paternidad pendiente ({pending_paternity.service_order_code || `Gestación #${pending_paternity.gestation_id}`}) · Rango Fx:{' '}
						{pending_paternity.f_min ?? '—'}% – {pending_paternity.f_max ?? '—'}%
					</Typography>
					<Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
						{pending_paternity.candidates.map((cand, idx) => (
							<Chip
								key={`${cand.node_type}-${cand.id ?? cand.semen_sire_id ?? idx}`}
								size="small"
								clickable={cand.node_type === 'CARAVAN' && cand.id !== null && Boolean(onSelectCaravan)}
								onClick={() => cand.node_type === 'CARAVAN' && cand.id && onSelectCaravan?.(cand.id)}
								label={`${cand.identification ? `#${cand.identification}` : cand.label} · ${cand.f !== null ? `Fx ${cand.f}%` : cand.risk_label}`}
								variant="outlined"
								color={cand.risk === 'CRITICAL' || cand.risk === 'HIGH' ? 'error' : cand.risk === 'MODERATE' ? 'warning' : 'default'}
								sx={{ fontWeight: 700, fontSize: '0.72rem' }}
							/>
						))}
					</Stack>
				</Alert>
			)}
		</Stack>
	);
}
