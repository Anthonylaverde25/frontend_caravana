import type { AssistantBlock } from '@/core/assistant/domain/AssistantTypes';

/** Blocks worth keeping on a board: the ones with figures. */
export function isPinnableBlock(block: AssistantBlock): boolean {
	return block.type === 'chart' || block.type === 'table' || block.type === 'kpis';
}
