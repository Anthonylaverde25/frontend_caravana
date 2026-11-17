import type { ClientRect, KeyboardCoordinateGetter, UniqueIdentifier } from '@dnd-kit/core';

const STEP_BY_KEY: Record<string, 1 | -1> = {
	ArrowRight: 1,
	ArrowDown: 1,
	ArrowLeft: -1,
	ArrowUp: -1
};

/** How far below the column top the dragged card lands: over the rows, clear of the header. */
const LANDING_OFFSET = 72;

/**
 * Keyboard dragging jumps from one open stage column to the next instead of nudging the card a few
 * pixels per key press. Columns are visited in reading order (top to bottom, left to right), and the
 * closed ones (own stage, INTERNAL) are skipped because their drop zones are disabled.
 */
export const stageKeyboardCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
	const step = STEP_BY_KEY[event.code];

	if (!step) return undefined;

	event.preventDefault();

	const { collisionRect, droppableRects, droppableContainers, over } = context;

	if (!collisionRect) return undefined;

	const columns = droppableContainers
		.getEnabled()
		.map((container) => ({ id: container.id, rect: droppableRects.get(container.id) }))
		.filter((c): c is { id: UniqueIdentifier; rect: ClientRect } => Boolean(c.rect))
		.sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);

	if (columns.length === 0) return undefined;

	const current = columns.findIndex((c) => c.id === over?.id);
	const nextIndex =
		current === -1 ? (step > 0 ? 0 : columns.length - 1) : (current + step + columns.length) % columns.length;
	const { rect } = columns[nextIndex];

	return {
		x: rect.left + rect.width / 2 - collisionRect.width / 2,
		y: rect.top + LANDING_OFFSET
	};
};

