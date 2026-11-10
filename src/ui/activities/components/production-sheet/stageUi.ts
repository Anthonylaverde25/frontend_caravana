/** Icon and color of each production stage, shared by the production sheet and its transfers. */
export const STAGE_UI_CONFIG: Record<string, { icon: string; color: string }> = {
	CRIA: { icon: 'heroicons-outline:home', color: '#4CAF50' },
	RECRIA: { icon: 'heroicons-outline:arrow-trending-up', color: '#2196F3' },
	INVERNADA: { icon: 'heroicons-outline:sun', color: '#FF9800' }
};

const FALLBACK = { icon: 'heroicons-outline:rectangle-stack', color: '#999' };

export function stageUi(code: string | undefined | null): { icon: string; color: string } {
	return (code && STAGE_UI_CONFIG[code]) || FALLBACK;
}
