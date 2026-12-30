import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ChoiceBlock } from '@/core/assistant/domain/AssistantTypes';
import SafeMarkdown from './blocks/SafeMarkdown';

interface ChoiceCardProps {
	block: ChoiceBlock;
	/** Only the newest answer, while nothing is pending, can still be answered. */
	active: boolean;
	onPick: (reply: string) => void;
}

/**
 * A question XIMON needs the user to answer with one of its options. The pick is sent as the user's
 * message; only an option the system suggests stands out. Once a later message exists the buttons are kept for reference, disabled.
 */
export function ChoiceCard({ block, active, onPick }: ChoiceCardProps) {
	return (
		<Box
			sx={{
				width: '100%',
				p: 1.5,
				px: 2,
				borderRadius: '8px',
				border: 1,
				borderColor: active ? 'primary.main' : 'divider',
				bgcolor: 'background.paper',
				display: 'flex',
				flexDirection: 'column',
				gap: 1
			}}
		>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
				<FuseSvgIcon size={16}>heroicons-outline:question-mark-circle</FuseSvgIcon>
				<Typography
					sx={{ fontSize: 'min', fontWeight: 600, }}
				>
					Elegí una opción
				</Typography>
			</Box>

			{block.answered && (
				<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{block.answered}</Typography>
			)}
			<SafeMarkdown markdown={block.question} />

			<Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1 }}>
				{block.options.map((option) => (
					<Button
						key={option.reply}
						variant={option.suggested ? 'contained' : 'outlined'}
						size="small"
						disabled={!active}
						onClick={() => onPick(option.reply)}
						sx={{
							px: 2,
							fontWeight: 600,
							borderRadius: '6px',
							textTransform: 'none',
							boxShadow: 'none',
							...(option.suggested &&
								active && {
									bgcolor: 'primary.main',
									color: 'primary.contrastText',
									'&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' }
								})
						}}
					>
						{option.label}
					</Button>
				))}
			</Box>
		</Box>
	);
}

export default ChoiceCard;
