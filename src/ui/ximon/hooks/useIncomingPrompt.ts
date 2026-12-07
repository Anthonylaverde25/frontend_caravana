import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { conversationStore } from '@/features/assistant/conversationStore';
import { promptFromNavigationState } from '../ximonRoutes';

interface UseIncomingPromptParams {
	/** The conversation list is hydrated, so a new tab will not be replaced by the stored ones. */
	ready: boolean;
	/** Called after the tab is opened (e.g. to show the chat column). */
	onOpened?: () => void;
}

/**
 * A question handed over in the navigation state (e.g. "Preguntar a XIMON" on a dashboard widget)
 * opens a new tab with it written in the composer, ready to complete and send. The state is then
 * cleared so a reload does not open it again.
 */
export function useIncomingPrompt({ ready, onOpened }: UseIncomingPromptParams): void {
	const location = useLocation();
	const navigate = useNavigate();
	const prompt = promptFromNavigationState(location.state);
	/** One tab per navigation, even when effects run twice (StrictMode) before the state is cleared. */
	const handledKeyRef = useRef<string | null>(null);

	useEffect(() => {
		if (!ready || !prompt || handledKeyRef.current === location.key) return;

		handledKeyRef.current = location.key;
		const tabId = conversationStore.createDraftTab();
		conversationStore.setDraft(tabId, prompt);
		onOpened?.();
		navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
	}, [ready, prompt, onOpened, navigate, location.key, location.pathname, location.search]);
}
