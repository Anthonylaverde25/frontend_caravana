import type { ThreadState } from '@/features/assistant/conversationStore';

/** Tabs shown in the bar before the rest go to the "N más" menu. */
export const MAX_VISIBLE_TABS = 6;

/** Splits the open tabs into the ones shown and the overflow; the active tab is always shown. */
export function splitVisibleTabs(
	openTabs: ThreadState[],
	activeId: string | null,
	max: number = MAX_VISIBLE_TABS
): { visible: ThreadState[]; hidden: ThreadState[] } {
	if (openTabs.length <= max) return { visible: openTabs, hidden: [] };

	const activeIndex = openTabs.findIndex((tab) => tab.id === activeId);

	if (activeIndex < 0 || activeIndex < max) {
		return { visible: openTabs.slice(0, max), hidden: openTabs.slice(max) };
	}

	const visible = [...openTabs.slice(0, max - 1), openTabs[activeIndex]];
	const visibleIds = new Set(visible.map((tab) => tab.id));

	return { visible, hidden: openTabs.filter((tab) => !visibleIds.has(tab.id)) };
}
