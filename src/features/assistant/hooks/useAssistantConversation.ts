import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { formatTurnTime, type AssistantResponse, type ConversationTurn } from '@/core/assistant/domain/AssistantTypes';
import { cancelThreadRequest, hydrateConversationsList, sendThreadMessage } from '../assistantActions';
import {
	conversationStore,
	getInFlightCount,
	MAX_CONCURRENT_REQUESTS,
	newLocalId,
	type ThreadState
} from '../conversationStore';

const EMPTY_TURNS: ConversationTurn[] = [];

export interface UseAssistantConversationOptions {
	/** When false, avoids automatic hydration while the host (e.g. closed drawer) is hidden. */
	enabled?: boolean;
}

/**
 * Exposes state and actions for a single assistant thread (defaults to the active tab).
 */
export function useAssistantConversation(
	conversationId?: string | null,
	options: UseAssistantConversationOptions = {}
) {
	const { enabled = true } = options;
	const { activeCompanyId } = useCompany();
	const state = useSyncExternalStore(conversationStore.subscribe, conversationStore.getSnapshot);

	useEffect(() => {
		const companyId = activeCompanyId ?? null;
		conversationStore.bindCompany(companyId);

		if (enabled && companyId !== null && !conversationStore.getSnapshot().listLoaded) {
			void hydrateConversationsList(companyId);
		}
	}, [activeCompanyId, enabled]);

	const targetId = conversationId ?? state.activeId;
	const thread: ThreadState | null = targetId ? (state.threads[targetId] ?? null) : null;
	const turns = thread?.turns ?? EMPTY_TURNS;
	const pending = thread?.pending ?? false;
	const isArchived = Boolean(thread?.archivedAt);
	const loadingMessages = thread?.loadingMessages ?? false;
	const selectedAnswerId = thread?.selectedAnswerId ?? null;
	const draft = thread?.draft ?? '';

	const inFlightCount = useMemo(() => getInFlightCount(state), [state]);
	const concurrencyLimitReached = !pending && inFlightCount >= MAX_CONCURRENT_REQUESTS;

	const ask = useCallback((question: string) => sendThreadMessage(targetId, question), [targetId]);

	const cancel = useCallback(() => {
		if (targetId) {
			cancelThreadRequest(targetId);
		}
	}, [targetId]);

	const setDraft = useCallback(
		(nextDraft: string) => {
			const id = targetId ?? conversationStore.ensureActiveThread();
			conversationStore.setDraft(id, nextDraft);
		},
		[targetId]
	);

	const select = useCallback(
		(answerId: string) => {
			if (targetId) {
				conversationStore.selectAnswer(targetId, answerId);
			}
		},
		[targetId]
	);

	/** Development only: plays a canned answer locally in the active thread without calling the API. */
	const simulate = useCallback(
		(question: string, response: AssistantResponse) => {
			const id = targetId ?? conversationStore.ensureActiveThread();
			const at = formatTurnTime();
			conversationStore.appendTurn(id, { id: newLocalId('sim-u-'), role: 'user', text: question, at });
			conversationStore.appendTurn(id, { id: newLocalId('sim-a-'), role: 'assistant', response, at });
		},
		[targetId]
	);

	const reset = useCallback(() => {
		conversationStore.createDraftTab();
	}, []);

	return {
		thread,
		turns,
		pending,
		isArchived,
		loadingMessages,
		selectedAnswerId,
		draft,
		concurrencyLimitReached,
		ask,
		cancel,
		setDraft,
		select,
		simulate,
		reset
	};
}
