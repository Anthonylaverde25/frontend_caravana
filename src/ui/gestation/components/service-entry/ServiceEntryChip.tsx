import { ButtonBase, Tooltip, Typography, type SxProps, type Theme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ServiceEntryKind } from '@/core/batches/domain/entities/Batch';
import { SERVICE_COLOR } from '@/ui/herd/utils/herdFormat';

/** With the bulls without planning it: the same mark, in a neutral colour. */
export const UNPLANNED_COLOR = '#667085';

/** How a batch stands with the bulls, in the words of the field. */
export const serviceEntryLabel = (entryKind: ServiceEntryKind | undefined) =>
	entryKind === 'UNPLANNED' ? 'Con toros, sin planificar' : 'En servicio';

export const serviceEntryColor = (entryKind: ServiceEntryKind | undefined) =>
	entryKind === 'UNPLANNED' ? UNPLANNED_COLOR : SERVICE_COLOR;

interface ServiceEntryChipProps {
	entryKind: ServiceEntryKind | undefined;
	/** The order it is in; omitted where the order is already named around the chip. */
	code?: string;
	onOpen?: () => void;
	sx?: SxProps<Theme>;
}

/** «EN SERVICIO · SO-…» or «CON TOROS, SIN PLANIFICAR · SO-…»: the one mark of a batch with bulls. */
export function ServiceEntryChip({ entryKind, code, onOpen, sx }: ServiceEntryChipProps) {
	const label = serviceEntryLabel(entryKind);

	return (
		<Tooltip title={onOpen ? 'Ver orden de servicio' : [label, code].filter(Boolean).join(' · ')}>
			<ButtonBase
				onClick={onOpen}
				disabled={!onOpen}
				sx={[
					{
						height: 22,
						px: 1.25,
						gap: 0.75,
						borderRadius: '6px',
						bgcolor: serviceEntryColor(entryKind),
						color: '#FFFFFF',
						flexShrink: 0,
						'&.Mui-disabled': { color: '#FFFFFF' }
					},
					...(Array.isArray(sx) ? sx : [sx])
				]}
			>
				<FuseSvgIcon size={12}>heroicons-outline:fire</FuseSvgIcon>
				<Typography
					component="span"
					sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}
				>
					{label.toUpperCase()}
				</Typography>
				{code && (
					<>
						<Typography
							component="span"
							aria-hidden="true"
							sx={{ fontSize: '0.68rem', opacity: 0.55 }}
						>
							·
						</Typography>
						<Typography
							component="span"
							sx={{ fontSize: '0.68rem', fontFamily: 'monospace', fontWeight: 600, whiteSpace: 'nowrap' }}
						>
							{code}
						</Typography>
					</>
				)}
			</ButtonBase>
		</Tooltip>
	);
}

export default ServiceEntryChip;
