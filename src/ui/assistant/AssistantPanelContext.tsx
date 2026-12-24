import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { conversationStore } from '@/features/assistant/conversationStore';
import { useAssistantConversation } from '@/features/assistant/hooks/useAssistantConversation';

interface AssistantPanelContextValue {
	isOpen: boolean;
	open: () => void;
	close: () => void;
	/** Opens a new conversation with the question written; the person sends it. */
	ask: (question: string) => void;
}

const AssistantPanelContext = createContext<AssistantPanelContextValue | null>(null);

/**
 * The one XIMON panel of the frame: the menu, the search window and the screens open the same one,
 * and it stays open when the screen changes.
 */
export function AssistantPanelProvider({ children }: { children: ReactNode }) {
	const [isOpen, setIsOpen] = useState(false);

	// Ties the conversations to the active company before the first question.
	useAssistantConversation(null, { enabled: false });

	const open = useCallback(() => setIsOpen(true), []);
	const close = useCallback(() => setIsOpen(false), []);
	const ask = useCallback((question: string) => {
		const { activeId, threads } = conversationStore.getSnapshot();
		const active = activeId ? threads[activeId] : null;
		// The conversation on screen, if nothing was written in it; an empty one is not left behind.
		const isBlank = active && !active.persisted && !active.pending && active.turns.length === 0 && !active.draft;

		conversationStore.setDraft(isBlank ? active.id : conversationStore.createDraftTab(), question);
		setIsOpen(true);
	}, []);
	const value = useMemo(() => ({ isOpen, open, close, ask }), [isOpen, open, close, ask]);

	return <AssistantPanelContext.Provider value={value}>{children}</AssistantPanelContext.Provider>;
}

/** Null in a frame without the panel: the caller then opens its own drawer. */
export function useAssistantPanel(): AssistantPanelContextValue | null {
	return useContext(AssistantPanelContext);
}
