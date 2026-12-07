import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Link from '@mui/material/Link';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SUGGESTED_QUERIES } from '../../data/suggestedQueriesCatalog';
import CanvasSectionHeader from './CanvasSectionHeader';

const ANALYSIS_PROMPTS = SUGGESTED_QUERIES.filter((q) => q.highlightCanvas).map((q) => q.prompt);

interface CanvasQueriesSectionProps {
	disabled: boolean;
	onPick: (prompt: string) => void;
	onOpenAll?: () => void;
}

/** "Consultar tus datos": the highlighted questions as a plain list, one per line. */
export function CanvasQueriesSection({ disabled, onPick, onOpenAll }: CanvasQueriesSectionProps) {
	return (
		<Box
			component="section"
			sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
		>
			<CanvasSectionHeader
				icon="heroicons-outline:chart-bar"
				title="Consultar tus datos"
				action={
					onOpenAll && (
						<Link
							component="button"
							type="button"
							underline="none"
							onClick={onOpenAll}
							disabled={disabled}
							sx={{ fontSize: '0.8rem', fontWeight: 600 }}
						>
							Ver las {SUGGESTED_QUERIES.length} consultas
						</Link>
					)
				}
			/>
			<Box sx={{ borderTop: 1, borderColor: 'divider' }}>
				{ANALYSIS_PROMPTS.map((prompt) => (
					<ButtonBase
						key={prompt}
						disabled={disabled}
						onClick={() => onPick(prompt)}
						sx={{
							width: '100%',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'flex-start',
							gap: 1.5,
							py: 1.5,
							px: 0.5,
							borderBottom: 1,
							borderColor: 'divider',
							textAlign: 'left',
							fontSize: '0.875rem',
							fontWeight: 500,
							color: 'text.primary',
							'& .go': { color: 'text.disabled' },
							'&:hover': { bgcolor: 'action.hover', color: 'primary.main' },
							'&:hover .go': { color: 'primary.main' },
							'&.Mui-disabled': { opacity: 0.5 }
						}}
					>
						<FuseSvgIcon
							size={15}
							sx={{ color: 'primary.main' }}
						>
							lucide:sparkles
						</FuseSvgIcon>
						<Box
							component="span"
							sx={{ flex: 1 }}
						>
							{prompt}
						</Box>
						<FuseSvgIcon
							className="go"
							size={16}
						>
							heroicons-outline:chevron-right
						</FuseSvgIcon>
					</ButtonBase>
				))}
			</Box>
		</Box>
	);
}

export default CanvasQueriesSection;
