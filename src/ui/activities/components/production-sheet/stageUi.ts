import { alpha, darken } from '@mui/material/styles';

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

/**
 * The shades of a stage color the sheet draws with. The base colors are light (orange on white
 * reads at about 2:1), so the solid icon tile and the head-count text use darkened steps of the
 * same hue; the stage keeps its identity and the text keeps its contrast.
 */
export function stageAccent(color: string): { solid: string; tint: string; ink: string } {
	return {
		solid: darken(color, 0.25),
		tint: alpha(color, 0.12),
		ink: darken(color, 0.5)
	};
}
