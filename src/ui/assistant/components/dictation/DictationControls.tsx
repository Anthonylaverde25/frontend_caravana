import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Dictation } from '@/features/assistant/hooks/useDictation';
import { formatDictationTime } from '@/features/assistant/dictation/dictationText';

interface DictationControlsProps {
	dictation: Dictation;
	disabled?: boolean;
}

/** The microphone of a message box; while dictating, its time, cancel and done. */
export function DictationControls({ dictation, disabled = false }: DictationControlsProps) {
	const { status, seconds, start, finish, cancel, retry } = dictation;

	if (status === 'idle') {
		return (
			<Tooltip title="Dictar">
				<span>
					<IconButton
						size="small"
						onClick={() => void start()}
						disabled={disabled}
						aria-label="Dictar"
						sx={{ color: 'text.secondary' }}
					>
						<FuseSvgIcon size={18}>heroicons-outline:microphone</FuseSvgIcon>
					</IconButton>
				</span>
			</Tooltip>
		);
	}

	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
			{/* First, away from where the microphone was: a double tap must not discard. */}
			<Tooltip title="Descartar lo dictado">
				<IconButton
					size="small"
					onClick={cancel}
					aria-label="Descartar lo dictado"
					sx={{ color: 'text.secondary' }}
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			{status === 'listening' && (
				<>
					<Box
						sx={{
							width: 8,
							height: 8,
							borderRadius: '50%',
							bgcolor: 'error.main',
							animation: 'dictation-pulse 1.4s ease-in-out infinite',
							'@keyframes dictation-pulse': { '50%': { opacity: 0.25 } },
							'@media (prefers-reduced-motion: reduce)': { animation: 'none' }
						}}
					/>
					<Typography
						sx={{ fontSize: '0.75rem', fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}
					>
						{formatDictationTime(seconds)}
					</Typography>
				</>
			)}
			{(status === 'starting' || status === 'finishing') && (
				<CircularProgress
					size={16}
					aria-label="Pasando a texto"
				/>
			)}
			{status === 'failed' && (
				<Button
					size="small"
					onClick={retry}
					sx={{ textTransform: 'none', fontSize: '0.75rem', fontWeight: 600, minWidth: 'auto', py: 0.25 }}
				>
					Reintentar
				</Button>
			)}
			{status === 'listening' && (
				<Tooltip title="Terminar y revisar antes de enviar">
					<IconButton
						size="small"
						color="primary"
						onClick={() => void finish()}
						aria-label="Terminar de dictar"
					>
						<FuseSvgIcon size={18}>heroicons-outline:check</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			)}
		</Box>
	);
}

export default DictationControls;
