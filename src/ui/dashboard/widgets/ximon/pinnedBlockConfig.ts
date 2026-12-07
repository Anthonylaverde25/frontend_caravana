import type { AssistantBlock } from '@/core/assistant/domain/AssistantTypes';

/** Library id of a widget pinned from an answer of XIMON. */
export const XIMON_PINNED_WIDGET_ID = 'ximon-pinned';

/** Keys of a pinned widget's config (BoardWidgetInstance.config only holds strings). */
export interface PinnedBlockConfig {
	block: AssistantBlock;
	question: string | null;
	pinnedAt: string;
	conversationId: string | null;
}

export function encodePinnedBlock(config: PinnedBlockConfig): Record<string, string> {
	return {
		block: JSON.stringify(config.block),
		question: config.question ?? '',
		pinnedAt: config.pinnedAt,
		conversationId: config.conversationId ?? ''
	};
}

export function decodePinnedBlock(config: Record<string, string> | undefined): PinnedBlockConfig | null {
	if (!config?.block) return null;

	try {
		const block = JSON.parse(config.block) as AssistantBlock;

		if (!block || typeof block !== 'object' || typeof block.type !== 'string') return null;

		return {
			block,
			question: config.question || null,
			pinnedAt: config.pinnedAt ?? '',
			conversationId: config.conversationId || null
		};
	} catch {
		return null;
	}
}
