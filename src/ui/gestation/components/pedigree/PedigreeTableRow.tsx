import { Avatar, Box, Checkbox, Chip, IconButton, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { formatInbreedingBadge, isHighOrCriticalRisk, type InbreedingListItem } from '@/core/genetics';
import PedigreeAncestorChip from './PedigreeAncestorChip';
import { formatNodeTag, getRiskPalette, getVitalStatusBadge } from './pedigreeRiskTheme';

interface PedigreeTableRowProps {
	r: InbreedingListItem;
	index: number;
	isSelected: boolean;
	page: number;
	rowsPerPage: number;
	onToggleSelect: (item: InbreedingListItem) => void;
	onFocusInTree: (id: number) => void;
	onOpenRiskyCrosses: (item: InbreedingListItem) => void;
	onOpenMatingAdvisor: (item: InbreedingListItem) => void;
	onOpenRescueDialog?: (females: InbreedingListItem[]) => void;
	isDark: boolean;
	zebraBg: string;
}

export default function PedigreeTableRow({
	r,
	index,
	isSelected,
	page,
	rowsPerPage,
	onToggleSelect,
	onFocusInTree,
	onOpenRiskyCrosses,
	onOpenMatingAdvisor,
	onOpenRescueDialog,
	isDark,
	zebraBg,
}: PedigreeTableRowProps) {
	const isEven = index % 2 === 1;
	const isMale = r.sex === 'M';
	const risk = r.risk;
	const palette = getRiskPalette(risk, isDark);
	const vitalBadge = getVitalStatusBadge(r.status);
	const hasInbreedingRisk = isHighOrCriticalRisk(risk);
	const hasModerateRisk = risk === 'MODERATE';

	const rowBg = isSelected
		? 'primary.soft'
		: hasInbreedingRisk
		? 'tone.danger.soft'
		: hasModerateRisk
		? 'tone.attention.soft'
		: isEven
		? zebraBg
		: 'inherit';

	const bodyCellStyle = {
		px: 1.5,
		py: 1.2,
		borderRight: '1px solid',
		borderBottom: '1px solid',
		borderColor: 'divider',
	};

	const depthLabel = r.tree_depth > 0 ? `${r.tree_depth}G (${r.completeness_index_5g}% 5G)` : '0G (Fundador)';

	return (
		<TableRow hover sx={{ bgcolor: rowBg, transition: 'background-color 0.15s ease' }}>
			<TableCell sx={{ ...bodyCellStyle, textAlign: 'center', p: 0.5 }}>
				<Checkbox size="small" checked={isSelected} onChange={() => onToggleSelect(r)} sx={{ p: 0.5 }} />
			</TableCell>

			<TableCell sx={{ ...bodyCellStyle, textAlign: 'center', color: 'text.secondary', fontSize: 'data', fontWeight: 600 }}>
				{page * rowsPerPage + index + 1}
			</TableCell>

			<TableCell sx={bodyCellStyle}>
				<Stack direction="row" spacing={1.2} alignItems="center">
					<Avatar
						sx={{
							width: 28,
							height: 28,
							bgcolor: isMale ? 'info.light' : 'secondary.light',
							color: isMale ? 'info.contrastText' : 'secondary.contrastText',
							fontSize: 'min',
							fontWeight: 600,
						}}
					>
						{isMale ? '♂' : '♀'}
					</Avatar>
					<Box>
						<Stack direction="row" spacing={0.5} alignItems="center">
							<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: 'primary.main', fontSize: 'data', lineHeight: 1.1 }}>
								{formatNodeTag(r.identification, r.label)}
							</Typography>
							{vitalBadge && (
								<Chip size="small" label={vitalBadge.label} color={vitalBadge.color} variant="outlined" sx={{ height: 16, fontSize: 'min', fontWeight: 600 }} />
							)}
						</Stack>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min', display: 'block' }}>
							{r.category || 'Bovino'} • {r.breed || 'Sin raza'}
						</Typography>
					</Box>
				</Stack>
			</TableCell>

			<TableCell sx={bodyCellStyle}>
				<Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'support', color: 'text.secondary' }}>
					{r.batch || '—'}
				</Typography>
			</TableCell>

			<TableCell sx={bodyCellStyle}>
				<Stack spacing={0.3}>
					<PedigreeAncestorChip ancestor={r.father} fallbackLabel="— Sin Padre" isMale isDark={isDark} />
					{r.sire_identification_method && (
						<Chip
							size="small"
							label={
								r.sire_identification_method === 'phenotype'
									? 'Fenotipo'
									: r.sire_identification_method === 'lab_genetic'
									? 'Genética'
									: 'Operativo'
							}
							sx={{ height: 16, fontSize: 'min', fontWeight: 600, width: 'fit-content' }}
						/>
					)}
				</Stack>
			</TableCell>

			<TableCell sx={bodyCellStyle}>
				<PedigreeAncestorChip ancestor={r.mother} fallbackLabel="— Sin Madre" isMale={false} isDark={isDark} />
			</TableCell>

			<TableCell sx={bodyCellStyle}>
				<Chip
					size="small"
					label={depthLabel}
					color={r.tree_depth >= 3 ? 'success' : r.tree_depth === 2 ? 'info' : r.tree_depth === 1 ? 'primary' : 'default'}
					variant={r.tree_depth > 0 ? 'outlined' : 'filled'}
					sx={{ fontWeight: 600, fontSize: 'min', height: 22 }}
				/>
			</TableCell>

			<TableCell sx={bodyCellStyle}>
				<Tooltip title={r.risk_label} arrow>
					<Chip
						size="small"
						label={formatInbreedingBadge(r.f, r.risk, r.f_min, r.f_max)}
						sx={{
							fontWeight: 600,
							fontSize: 'min',
							height: 22,
							borderRadius: '4px',
							bgcolor: palette.bg,
							color: palette.text,
							border: '1px solid',
							borderColor: palette.border,
						}}
					/>
				</Tooltip>
			</TableCell>

			<TableCell sx={{ ...bodyCellStyle, textAlign: 'center' }}>
				{r.offspring_count > 0 ? (
					<Chip size="small" label={r.offspring_count} color="primary" sx={{ height: 20, fontWeight: 600, fontSize: 'min' }} />
				) : (
					<Typography variant="caption" sx={{ color: 'text.disabled' }}>0</Typography>
				)}
			</TableCell>

			<TableCell sx={{ ...bodyCellStyle, textAlign: 'center', borderRight: 0 }}>
				<Stack direction="row" spacing={0.5} justifyContent="center">
					<Tooltip title="Ver en Árbol Genealógico">
						<IconButton size="small" color="primary" onClick={() => onFocusInTree(r.id)} sx={{ p: 0.5 }}>
							<FuseSvgIcon size={18}>heroicons-outline:chart-bar</FuseSvgIcon>
						</IconButton>
					</Tooltip>
					<Tooltip title="Ver Cruces Riesgosos de este Animal">
						<IconButton size="small" color="error" onClick={() => onOpenRiskyCrosses(r)} sx={{ p: 0.5 }}>
							<FuseSvgIcon size={18}>heroicons-outline:exclamation-triangle</FuseSvgIcon>
						</IconButton>
					</Tooltip>
					<Tooltip title="Simular Apareamiento (Cruza)">
						<IconButton size="small" color="warning" onClick={() => onOpenMatingAdvisor(r)} sx={{ p: 0.5 }}>
							<FuseSvgIcon size={18}>heroicons-outline:heart</FuseSvgIcon>
						</IconButton>
					</Tooltip>
					{r.sex === 'H' && r.in_herd && onOpenRescueDialog && (
						<Tooltip title="Planificar Orden de Rescate Exogámico">
							<IconButton size="small" sx={{ color: 'tone.done.main', p: 0.5 }} onClick={() => onOpenRescueDialog([r])}>
								<FuseSvgIcon size={18}>heroicons-outline:sparkles</FuseSvgIcon>
							</IconButton>
						</Tooltip>
					)}
				</Stack>
			</TableCell>
		</TableRow>
	);
}
