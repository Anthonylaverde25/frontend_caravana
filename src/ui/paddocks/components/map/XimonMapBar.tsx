import { FormEvent, useEffect, useRef, useState } from 'react';
import { IconButton, InputBase, Paper } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { sendThreadMessage } from '@/features/assistant/assistantActions';
import { conversationStore } from '@/features/assistant/conversationStore';
import { useAssistantConversation } from '@/features/assistant/hooks/useAssistantConversation';
import { useDictation } from '@/features/assistant/hooks/useDictation';
import DictationControls from '@/ui/assistant/components/dictation/DictationControls';
import { dictationPlaceholder } from '@/ui/assistant/components/dictation/dictationPlaceholder';
import { useAssistantPanel } from '@/ui/assistant/AssistantPanelContext';
import VirtualAssistantDrawer from '@/ui/assistant/VirtualAssistantDrawer';

/**
 * Asks XIMON from the map. The answer (and the confirmation of whatever it would register) opens in
 * its usual panel: without the AI, batches still move with «Mover lote» or from the sheet.
 */
export default function XimonMapBar() {
	const [text, setText] = useState('');
	const [open, setOpen] = useState(false);
	const panel = useAssistantPanel();
	const inputRef = useRef<HTMLInputElement>(null);
	const ask = (message: string) => {
		if (!message.trim()) return;

		void sendThreadMessage(conversationStore.createDraftTab(), message);
		setText('');

		if (panel) panel.open();
		else setOpen(true);
	};
	const dictation = useDictation({ value: text, onChange: setText, onSend: ask });
	const listening = dictation.status === 'listening';

	// Enter must reach the box, not the microphone button that was just pressed.
	useEffect(() => {
		if (listening) inputRef.current?.focus();
	}, [listening]);

	// Ties the conversations to the active company before the first question.
	useAssistantConversation(null, { enabled: false });

	// One line only: keep the last words in sight.
	useEffect(() => {
		if (dictation.active && inputRef.current) inputRef.current.scrollLeft = inputRef.current.scrollWidth;
	}, [dictation.active, dictation.text]);

	const send = (event: FormEvent) => {
		event.preventDefault();

		if (dictation.active) dictation.finishAndSend();
		else ask(text);
	};

	return (
		<>
			<Paper
				component="form"
				elevation={2}
				onSubmit={send}
				sx={{
					position: 'absolute',
					// Between the legend and the credits, above the map's scale bar.
					bottom: { xs: 100, sm: 48 },
					// On a phone it leaves the right edge to the zoom buttons.
					left: { xs: 12, sm: '50%' },
					right: { xs: 56, sm: 'auto' },
					transform: { sm: 'translateX(-50%)' },
					zIndex: 2,
					display: 'flex',
					alignItems: 'center',
					width: { sm: 'min(480px, calc(100% - 320px))' },
					pl: 2,
					pr: 0.5,
					py: 0.5,
					borderRadius: '28px'
				}}
			>
				<InputBase
					fullWidth
					inputRef={inputRef}
					readOnly={dictation.active}
					value={dictation.text}
					onChange={(event) => setText(event.target.value)}
					placeholder={dictationPlaceholder(dictation) ?? 'Pedile a XIMON: mové Recría a Oeste'}
					inputProps={{ 'aria-label': 'Pedile algo a XIMON', maxLength: 4000 }}
					sx={{ fontSize: '0.875rem', color: dictation.active ? 'text.secondary' : undefined }}
				/>
				<DictationControls dictation={dictation} />
				{(!dictation.active || listening) && (
					<IconButton
						type="submit"
						aria-label="Enviar a XIMON"
						sx={{ width: 40, height: 40, bgcolor: 'action.hover', color: 'text.primary' }}
					>
						<FuseSvgIcon size={18}>heroicons-outline:arrow-up</FuseSvgIcon>
					</IconButton>
				)}
			</Paper>
			{!panel && (
				<VirtualAssistantDrawer
					open={open}
					onClose={() => setOpen(false)}
				/>
			)}
		</>
	);
}
