import { useEffect, useRef, type KeyboardEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { MAX_CONCURRENT_REQUESTS } from '@/features/assistant/conversationStore';
import { useDictation } from '@/features/assistant/hooks/useDictation';
import DictationControls from './dictation/DictationControls';
import { dictationPlaceholder } from './dictation/dictationPlaceholder';

const MAX_LENGTH = 4000;

interface ComposerProps {
	/** Conversation being written to: a dictation belongs to the one where it started. */
	threadId?: string | null;
	value: string;
	onChange: (nextValue: string) => void;
	pending?: boolean;
	archived?: boolean;
	disabled?: boolean;
	concurrencyLimitReached?: boolean;
	maxConcurrent?: number;
	/** Takes the focus on opening and on changing conversation. */
	autoFocus?: boolean;
	onSend: (text: string) => void;
	onCancel?: () => void;
}

/** The question box: Enter sends (also what is being dictated), Shift+Enter breaks the line. Supports per-thread drafts and cancel. */
export function Composer({
	threadId = null,
	value,
	onChange,
	pending = false,
	archived = false,
	disabled = false,
	concurrencyLimitReached = false,
	maxConcurrent = MAX_CONCURRENT_REQUESTS,
	autoFocus = false,
	onSend,
	onCancel
}: ComposerProps) {
	const inputRef = useRef<HTMLTextAreaElement>(null);
	const change = (nextValue: string) => onChange(nextValue.slice(0, MAX_LENGTH));
	const sendBlocked = disabled || pending || archived || concurrencyLimitReached;
	const submit = (message: string) => {
		const text = message.trim().slice(0, MAX_LENGTH);

		if (text && !sendBlocked) onSend(text);
	};
	const dictation = useDictation({ value, onChange: change, onSend: submit, scope: threadId });
	const listening = dictation.status === 'listening';
	const send = () => (dictation.active ? dictation.finishAndSend() : submit(value));

	useEffect(() => {
		const input = inputRef.current;

		if (!autoFocus || !input) return;

		input.focus();
		// After a question that arrived written, not before it.
		input.setSelectionRange(input.value.length, input.value.length);
	}, [autoFocus, threadId]);

	// Enter must reach the box, not the microphone button that was just pressed.
	useEffect(() => {
		if (listening) inputRef.current?.focus();
	}, [listening]);

	// The words being dictated stay in sight when they no longer fit in the box.
	useEffect(() => {
		if (dictation.active && inputRef.current) inputRef.current.scrollTop = inputRef.current.scrollHeight;
	}, [dictation.active, dictation.text]);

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
				placeholder={
					archived
						? 'Conversación archivada (solo lectura)'
						: (dictationPlaceholder(dictation) ?? 'Preguntale a XIMON…')
				}
				inputRef={inputRef}
				value={dictation.text}
				onChange={(event) => change(event.target.value)}
				onKeyDown={handleKeyDown}
				sx={{
					'& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '8px', fontSize: '0.875rem' },
					// Not final yet: the last words may still be corrected.
					'& textarea': { color: dictation.active ? 'text.secondary' : undefined }
				}}
				slotProps={{
					input: {
						disableUnderline: true,
						readOnly: dictation.active,
						endAdornment: (
							<InputAdornment position="end">
								{!archived && (
									<DictationControls
										dictation={dictation}
										disabled={disabled}
									/>
								)}
								{dictation.active && !listening ? null : pending && onCancel ? (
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
										disabled={sendBlocked || !(listening || value.trim())}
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
