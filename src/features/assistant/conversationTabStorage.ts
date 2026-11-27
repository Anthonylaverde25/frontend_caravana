/**
 * Persists open persisted tab IDs and the active tab ID per company so /assistant restores the
 * user's working set after a browser reload.
 */
export interface StoredTabsSnapshot {
	openTabIds: string[];
	activeId: string | null;
}

const storageKey = (companyId: number) => `assistant:tabs:company:${companyId}`;

export function loadStoredTabs(companyId: number | null): StoredTabsSnapshot {
	if (companyId === null) return { openTabIds: [], activeId: null };

	try {
		const raw = localStorage.getItem(storageKey(companyId));

		if (!raw) return { openTabIds: [], activeId: null };

		const parsed = JSON.parse(raw) as Partial<StoredTabsSnapshot>;
		const openTabIds = Array.isArray(parsed.openTabIds)
			? parsed.openTabIds.filter((id): id is string => typeof id === 'string' && !id.startsWith('draft-'))
			: [];
		const activeId =
			typeof parsed.activeId === 'string' && !parsed.activeId.startsWith('draft-') ? parsed.activeId : null;

		return { openTabIds, activeId };
	} catch {
		return { openTabIds: [], activeId: null };
	}
}

export function saveStoredTabs(companyId: number | null, openTabIds: string[], activeId: string | null): void {
	if (companyId === null) return;

	const persistedOpen = openTabIds.filter((id) => !id.startsWith('draft-'));
	const persistedActive = activeId && !activeId.startsWith('draft-') ? activeId : null;

	try {
		localStorage.setItem(
			storageKey(companyId),
			JSON.stringify({ openTabIds: persistedOpen, activeId: persistedActive })
		);
	} catch {
		// Ignore quota / privacy mode errors.
	}
}
