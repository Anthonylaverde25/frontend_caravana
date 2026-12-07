import type { ThreadState } from '@/features/assistant/conversationStore';

export type TabStatus = 'running' | 'unread' | 'error' | null;

export function tabStatusOf(tab: Pick<ThreadState, 'pending' | 'unread' | 'error'>): TabStatus {
	if (tab.pending) return 'running';

	if (tab.error) return 'error';

	if (tab.unread) return 'unread';

	return null;
}
