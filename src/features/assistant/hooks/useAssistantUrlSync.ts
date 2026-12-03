import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import type { ThreadState } from '../conversationStore';

interface UseAssistantUrlSyncParams {
	listLoaded: boolean;
	activeThread: ThreadState | null;
	openConversation: (id: string) => Promise<boolean>;
}

/** Sets or clears ?c= and keeps every other query param (e.g. the open printable-sheets dialog). */
function withConversation(id: string | null) {
	return (current: URLSearchParams): URLSearchParams => {
		const next = new URLSearchParams(current);

		if (id) next.set('c', id);
		else next.delete('c');

		return next;
	};
}

/**
 * Bidirectional sync between /ximon?c=<uuid> and the active persisted conversation tab.
 */
export function useAssistantUrlSync({ listLoaded, activeThread, openConversation }: UseAssistantUrlSyncParams): void {
	const [searchParams, setSearchParams] = useSearchParams();
	const urlConversationId = searchParams.get('c');

	const hydratedOnceRef = useRef(false);
	const lastSyncedUrlRef = useRef<string | null>(null);
	const pendingUrlOpenRef = useRef(false);

	useEffect(() => {
		if (!listLoaded) {
			hydratedOnceRef.current = false;
			pendingUrlOpenRef.current = false;
			return undefined;
		}

		let cancelled = false;
		const isInitial = !hydratedOnceRef.current;

		if (isInitial) {
			hydratedOnceRef.current = true;
		}

		if (urlConversationId && (isInitial || urlConversationId !== lastSyncedUrlRef.current)) {
			lastSyncedUrlRef.current = urlConversationId;
			pendingUrlOpenRef.current = true;
			void openConversation(urlConversationId)
				.then((ok) => {
					if (cancelled) return;

					if (!ok) {
						lastSyncedUrlRef.current = null;
						setSearchParams(withConversation(null), { replace: true });
					}
				})
				.finally(() => {
					if (!cancelled) {
						pendingUrlOpenRef.current = false;
					}
				});
		}

		return () => {
			cancelled = true;
		};
	}, [listLoaded, urlConversationId, openConversation, setSearchParams]);

	useEffect(() => {
		if (!listLoaded || !hydratedOnceRef.current || pendingUrlOpenRef.current) return;

		const desired = activeThread?.persisted ? activeThread.id : null;

		if (desired === urlConversationId) {
			lastSyncedUrlRef.current = desired;
			return;
		}

		lastSyncedUrlRef.current = desired;
		setSearchParams(withConversation(desired), { replace: true });
	}, [listLoaded, activeThread?.id, activeThread?.persisted, urlConversationId, setSearchParams]);
}
