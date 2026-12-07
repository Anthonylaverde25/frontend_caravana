import { Link as RouterLink } from 'react-router';
import { Chip, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ReadHeader } from '@/core/fiscal/domain/entities/ProviderRecognition';

/**
 * The paper read is already registered (Delivery H, D7): a warning with a link to it. It does not
 * block; the check at register stays as it is.
 */
export default function DuplicateReadChip({ duplicate }: { duplicate: NonNullable<ReadHeader['duplicate']> }) {
	return (
		<Tooltip
			title={`${duplicate.label} · ${duplicate.issuedAt.split('-').reverse().join('/')}: abrir el registrado`}
		>
			<Chip
				size="small"
				clickable
				component={RouterLink}
				to={`/fiscal-documents/${duplicate.id}`}
				target="_blank"
				icon={
					<FuseSvgIcon
						size={13}
						sx={{ color: 'warning.dark' }}
					>
						heroicons-outline:document-duplicate
					</FuseSvgIcon>
				}
				label="Ya registrado"
				sx={{
					height: 20,
					fontSize: '0.68rem',
					fontWeight: 700,
					bgcolor: (theme) => alpha(theme.palette.warning.main, 0.14),
					color: 'warning.dark',
					border: (theme) => `1px solid ${alpha(theme.palette.warning.main, 0.3)}`
				}}
			/>
		</Tooltip>
	);
}
