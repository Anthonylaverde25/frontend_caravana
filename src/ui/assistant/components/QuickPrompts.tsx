import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SUGGESTED_QUERIES } from '../data/suggestedQueriesCatalog';

const QUICK_PROMPTS = SUGGESTED_QUERIES.filter((q) => q.highlightQuick).map((q) => q.prompt);

interface QuickPromptsProps {
	disabled: boolean;
	onPick: (prompt: string) => void;
	onOpenAll?: () => void;
}

/** Starting points that map to what the assistant can actually read today. */
export function QuickPrompts({ disabled, onPick, onOpenAll }: QuickPromptsProps) {
	return (
		<Box>
			<Typography
				sx={{
					display: 'block',
					mb: 1,
					fontWeight: 600,
					color: 'text.secondary',
					textTransform: 'uppercase',
					letterSpacing: '0.05em',
					fontSize: '0.7rem'
				}}
			>
				Consultas sugeridas
			</Typography>
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
				{QUICK_PROMPTS.map((prompt) => (
					<Chip
						key={prompt}
						label={prompt}
						size="small"
						clickable
						disabled={disabled}
						onClick={() => onPick(prompt)}
						icon={<FuseSvgIcon size={14}>lucide:sparkles</FuseSvgIcon>}
						sx={{ fontSize: '0.75rem', bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}
					/>
				))}

				{onOpenAll && (
					<Chip
						label={`Ver catálogo (${SUGGESTED_QUERIES.length})`}
						size="small"
						clickable
						disabled={disabled}
						onClick={onOpenAll}
						icon={<FuseSvgIcon size={14}>heroicons-outline:squares-2x2</FuseSvgIcon>}
						sx={{
							fontSize: '0.75rem',
							fontWeight: 600,
							bgcolor: 'primary.light',
							color: 'primary.contrastText',
							'&:hover': { bgcolor: 'primary.main' }
						}}
					/>
				)}
			</Box>
		</Box>
	);
}

export default QuickPrompts;
