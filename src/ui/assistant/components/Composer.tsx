import type { KeyboardEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { MAX_CONCURRENT_REQUESTS } from '@/features/assistant/conversationStore';

const MAX_LENGTH = 4000;

interface ComposerProps {
	value: string;
	onChange: (nextValue: string) => void;
	pending?: boolean;
	archived?: boolean;
	disabled?: boolean;
	concurrencyLimitReached?: boolean;
	maxConcurrent?: number;
	onSend: (text: string) => void;
	onCancel?: () => void;
}

/** The question box: Enter sends, Shift+Enter breaks the line. Supports per-thread drafts and cancel. */
export function Composer({
	value,
	onChange,
	pending = false,
	archived = false,
	disabled = false,
	concurrencyLimitReached = false,
	maxConcurrent = MAX_CONCURRENT_REQUESTS,
	onSend,
	onCancel
}: ComposerProps) {
	const sendBlocked = disabled || pending || archived || concurrencyLimitReached;

	const send = () => {
		const text = value.trim();

		if (!text || sendBlocked) return;

		onSend(text);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Enter' && !event.shiftKey) {
			event.preventDefault();
			send();
		}
	};

	return (
		<Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
			{archived && (
				<Alert
					severity="info"
					sx={{ mb: 1.25, py: 0.25, px: 1.25, fontSize: '0.75rem', alignItems: 'center' }}
				>
					Conversación archivada. Restaurala desde Historial para seguir escribiendo.
				</Alert>
			)}
			{!archived && concurrencyLimitReached && !pending && (
				<Alert
					severity="warning"
					sx={{ mb: 1.25, py: 0.25, px: 1.25, fontSize: '0.75rem', alignItems: 'center' }}
				>
					Ya hay {maxConcurrent} consultas en ejecución en paralelo. Esperá a que termine una o detenela para
					enviar otra.
				</Alert>
			)}
			<TextField
				fullWidth
				multiline
				maxRows={4}
				variant="filled"
				hiddenLabel
				size="small"
				disabled={archived}
				placeholder={archived ? 'Conversación archivada (solo lectura)' : 'Preguntale a XIMON…'}
				value={value}
				onChange={(event) => onChange(event.target.value.slice(0, MAX_LENGTH))}
				onKeyDown={handleKeyDown}
				sx={{
					'& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '8px', fontSize: '0.875rem' }
				}}
				slotProps={{
					input: {
						disableUnderline: true,
						endAdornment: (
							<InputAdornment position="end">
								{pending && onCancel ? (
									<Button
										size="small"
										color="error"
										variant="outlined"
										onClick={onCancel}
										startIcon={<FuseSvgIcon size={14}>heroicons-outline:stop</FuseSvgIcon>}
										sx={{
											textTransform: 'none',
											fontSize: '0.75rem',
											fontWeight: 600,
											borderRadius: '6px',
											py: 0.25,
											px: 1,
											minWidth: 'auto'
										}}
									>
										Detener
									</Button>
								) : (
									<IconButton
										color="primary"
										size="small"
										onClick={send}
										disabled={sendBlocked || !value.trim()}
										aria-label="Enviar"
									>
										<FuseSvgIcon size={18}>heroicons-outline:paper-airplane</FuseSvgIcon>
									</IconButton>
								)}
							</InputAdornment>
						)
					}
				}}
			/>
			<Typography
				sx={{ display: 'block', textAlign: 'center', color: 'text.secondary', fontSize: '0.65rem', mt: 1 }}
			>
				XIMON responde con los registros del establecimiento; consulta datos y registra sólo lo que le pedís,
				con tu confirmación.
			</Typography>
		</Box>
	);
}

export default Composer;
