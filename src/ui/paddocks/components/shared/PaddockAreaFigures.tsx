import { Box, Button, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Permission } from '@/core/access/permissions';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { measuredArea, signedPct } from '@/core/paddocks/domain/rules/boundaryRules';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { useCan } from '@/features/access/useCan';
import { useAdoptMeasuredAction } from './useAdoptMeasuredAction';

const hectares = (value: number) =>
	`${value.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ha`;

/**
 * Declared and measured hectares side by side, so the producer decides which one the paddock keeps
 * (MP4, AGENTS.md §5.D). Nothing without an outline. The declared one stays until it is changed.
 */
export default function PaddockAreaFigures({ paddock, readOnly = false }: { paddock: Paddock; readOnly?: boolean }) {
	const canEdit = useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const { adopt, pending } = useAdoptMeasuredAction();
	const measured = measuredArea(paddock);

	if (!measured) return null;

	const declared = formatHa(paddock.areaHa);
	const comparison = declared
		? `${measured.gapPct !== null ? `${signedPct(measured.gapPct)} frente a las ` : 'frente a las '}${declared} declaradas`
		: 'sin superficie declarada';

	return (
		<Box
			sx={(theme) => ({
				mt: 1.5,
				px: 2,
				py: 1,
				display: 'flex',
				alignItems: 'center',
				gap: 1.5,
				flexWrap: 'wrap',
				borderRadius: '8px',
				border: 1,
				borderColor: measured.mismatch ? 'warning.light' : 'divider',
				bgcolor: measured.mismatch ? alpha(theme.palette.warning.main, 0.08) : 'transparent'
			})}
		>
			<FuseSvgIcon
				size={16}
				color={measured.mismatch ? 'warning' : 'action'}
			>
				heroicons-outline:map
			</FuseSvgIcon>
			<Typography
				variant="body2"
				sx={{ flex: 1, minWidth: 220 }}
			>
				<Box
					component="span"
					sx={{ fontWeight: 600 }}
				>
					Medidas en el mapa: {hectares(measured.measuredHa)}
				</Box>
				<Box
					component="span"
					sx={{ color: measured.mismatch ? 'warning.dark' : 'text.secondary' }}
				>
					{' · '}
					{comparison}
				</Box>
			</Typography>
			{canEdit && !readOnly && measured.adoptable && (
				<Button
					size="small"
					disabled={pending}
					onClick={() => adopt(paddock)}
					sx={{ fontWeight: 600, textTransform: 'none' }}
				>
					{declared ? 'Usar las medidas' : 'Usar como superficie'}
				</Button>
			)}
		</Box>
	);
}
