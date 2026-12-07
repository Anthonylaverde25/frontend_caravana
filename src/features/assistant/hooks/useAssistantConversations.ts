import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { assistantRepository } from '@/core/assistant/infrastructure/repositories/ApiAssistantRepository';
import { hydrateConversationsList, loadThreadMessages, openPersistedConversation } from '../assistantActions';
import { conversationStore, getInFlightCount, MAX_CONCURRENT_REQUESTS, type ThreadState } from '../conversationStore';

export interface UseAssistantConversationsOptions {
	/** When false, skips automatic list hydration until enabled (still binds company changes). */
	enabled?: boolean;
}

/**
 * Manages the active company's assistant conversations, open tabs, hydration, and CRUD mutations.
 */
export function useAssistantConversations(options: UseAssistantConversationsOptions = {}) {
	const { enabled = true } = options;
	const { activeCompanyId } = useCompany();
	const state = useSyncExternalStore(conversationStore.subscribe, conversationStore.getSnapshot);

	useEffect(() => {
		const companyId = activeCompanyId ?? null;
		conversationStore.bindCompany(companyId);

		if (enabled && companyId !== null) {
			void hydrateConversationsList(companyId);
		}
	}, [activeCompanyId, enabled]);

	const activeThread: ThreadState | null = state.activeId ? (state.threads[state.activeId] ?? null) : null;

	useEffect(() => {
		if (enabled && activeThread?.persisted && !activeThread.loadedMessages && !activeThread.loadingMessages) {
			void loadThreadMessages(activeThread.id);
		}
	}, [
		enabled,
		activeThread?.id,
		activeThread?.persisted,
		activeThread?.loadedMessages,
		activeThread?.loadingMessages
	]);

	const conversations = useMemo(
		() =>
			state.conversationsOrder
				.map((id) => state.threads[id])
				.filter((thread): thread is ThreadState => Boolean(thread && thread.persisted && !thread.archivedAt)),
		[state.conversationsOrder, state.threads]
	);

	const openTabs = useMemo(
		() =>
			state.openTabIds.map((id) => state.threads[id]).filter((thread): thread is ThreadState => Boolean(thread)),
		[state.openTabIds, state.threads]
	);

	const inFlightCount = useMemo(() => getInFlightCount(state), [state]);

	const createDraftTab = useCallback(() => conversationStore.createDraftTab(), []);

	const selectTab = useCallback((id: string) => {
		conversationStore.selectTab(id);
		void loadThreadMessages(id);
	}, []);

	const openConversation = useCallback((id: string) => openPersistedConversation(id), []);

	const closeTab = useCallback((id: string, keepRunning = false) => {
		conversationStore.closeTab(id, keepRunning);
	}, []);

	const renameConversation = useCallback(async (id: string, title: string) => {
		const trimmed = title.trim();
		const companyId = conversationStore.getSnapshot().companyId;

		if (!trimmed || companyId === null) return;

		const updated = await assistantRepository.updateConversation(id, { title: trimmed });

		if (conversationStore.getSnapshot().companyId !== companyId) return;

		conversationStore.upsertSummary(updated, false, false);
	}, []);

	const archiveConversation = useCallback(async (id: string, archived: boolean) => {
		const companyId = conversationStore.getSnapshot().companyId;

		if (companyId === null) return;

		const updated = await assistantRepository.updateConversation(id, { archived });

		if (conversationStore.getSnapshot().companyId !== companyId) return;

		conversationStore.upsertSummary(updated, false, !archived);

		if (archived && conversationStore.getSnapshot().openTabIds.includes(id)) {
			conversationStore.closeTab(id);
		}
	}, []);

	const deleteConversation = useCallback(async (id: string) => {
		const companyId = conversationStore.getSnapshot().companyId;

		if (companyId === null) return;

		await assistantRepository.deleteConversation(id);

		if (conversationStore.getSnapshot().companyId !== companyId) return;

		conversationStore.removeConversation(id);
	}, []);

	const refreshList = useCallback(async () => {
		const companyId = conversationStore.getSnapshot().companyId;

		if (companyId !== null) {
			await hydrateConversationsList(companyId, true);
		}
	}, []);

	return {
		conversations,
		openTabs,
		activeId: state.activeId,
		activeThread,
		listLoading: state.listLoading,
		listLoaded: state.listLoaded,
		listError: state.listError,
		inFlightCount,
		maxConcurrent: MAX_CONCURRENT_REQUESTS,
		createDraftTab,
		selectTab,
		openConversation,
		closeTab,
		renameConversation,
		archiveConversation,
		deleteConversation,
		refreshList
	};
}
