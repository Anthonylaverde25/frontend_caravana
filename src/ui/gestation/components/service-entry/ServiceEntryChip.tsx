import { ButtonBase, Tooltip, Typography, type SxProps, type Theme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ServiceEntryKind } from '@/core/batches/domain/entities/Batch';
import type { StatusTone } from '@/configs/theme/statusTones';

/** How a batch stands with the bulls, in the words of the field. */
export const serviceEntryLabel = (entryKind: ServiceEntryKind | undefined) =>
	entryKind === 'UNPLANNED' ? 'Con toros, sin planificar' : 'En servicio';

/** With the bulls without planning it: the same mark, in the neutral tone. */
export const serviceEntryTone = (entryKind: ServiceEntryKind | undefined): StatusTone =>
	entryKind === 'UNPLANNED' ? 'neutral' : 'progress';

interface ServiceEntryChipProps {
	entryKind: ServiceEntryKind | undefined;
	/** The order it is in; omitted where the order is already named around the chip. */
	code?: string;
	onOpen?: () => void;
	sx?: SxProps<Theme>;
}

/** «En servicio · SO-…» or «Con toros, sin planificar · SO-…»: the one mark of a batch with bulls. */
export function ServiceEntryChip({ entryKind, code, onOpen, sx }: ServiceEntryChipProps) {
	const label = serviceEntryLabel(entryKind);
	const tone = `tone.${serviceEntryTone(entryKind)}`;

	return (
		<Tooltip title={onOpen ? 'Ver orden de servicio' : [label, code].filter(Boolean).join(' · ')}>
			<ButtonBase
				onClick={onOpen}
				disabled={!onOpen}
				sx={[
					{
						height: 24,
						px: 1.25,
						gap: 0.75,
						borderRadius: '6px',
						border: '1px solid',
						borderColor: `${tone}.main`,
						bgcolor: `${tone}.soft`,
						color: `${tone}.main`,
						flexShrink: 0,
						'&.Mui-disabled': { color: `${tone}.main` }
					},
					...(Array.isArray(sx) ? sx : [sx])
				]}
			>
				<FuseSvgIcon size={12}>heroicons-outline:fire</FuseSvgIcon>
				<Typography
					component="span"
					sx={{ fontSize: 'min', fontWeight: 600, whiteSpace: 'nowrap' }}
				>
					{label}
				</Typography>
				{code && (
					<>
						<Typography
							component="span"
							aria-hidden="true"
							sx={{ fontSize: 'min', opacity: 0.55 }}
						>
							·
						</Typography>
						<Typography
							component="span"
							sx={{ fontSize: 'min', fontVariantNumeric: 'tabular-nums', fontWeight: 600, whiteSpace: 'nowrap' }}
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
