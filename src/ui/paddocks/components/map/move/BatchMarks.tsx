import { Box, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BatchMark, BatchMarkKind } from '@/core/paddocks/domain/rules/batchMarkRules';
import { MapTag, type MapTagTone } from '../view/PaddockMapTags';

const MARKS: Record<BatchMarkKind, { icon: string; tone: MapTagTone }> = {
	service: { icon: 'heroicons-outline:fire', tone: 'service' },
	unplanned: { icon: 'heroicons-outline:exclamation-triangle', tone: 'alert' },
	water: { icon: 'lucide:droplets', tone: 'water' }
};

/** What to know of a batch before moving it: in color and by name when it is so, a grey icon when not. */
export default function BatchMarks({ marks }: { marks: BatchMark[] }) {
	return (
		<Stack
			component="span"
			direction="row"
			alignItems="center"
			flexWrap="wrap"
			useFlexGap
			spacing={0.75}
			sx={{ mt: 0.5 }}
		>
			{marks.map(({ kind, on, label }) =>
				on ? (
					<MapTag
						key={kind}
						tone={MARKS[kind].tone}
						icon={MARKS[kind].icon}
						label={label}
					/>
				) : (
					<Box
						key={kind}
						component="span"
						role="img"
						aria-label={label}
						title={label}
						sx={{ display: 'inline-flex', px: 0.5, py: 0.4, color: 'text.disabled' }}
					>
						<FuseSvgIcon
							size={16}
							color="inherit"
						>
							{MARKS[kind].icon}
						</FuseSvgIcon>
					</Box>
				)
			)}
		</Stack>
	);
}
