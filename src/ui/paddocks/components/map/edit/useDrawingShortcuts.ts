import { useEffect, useRef } from 'react';
import type { DrawingPhase } from './useBoundaryDrawing';

interface DrawingActions {
	undoPoint: () => void;
	undoEdit: () => void;
	finishOutline: () => boolean;
}

/** Typing in a field keeps its own undo; a focused button keeps Enter to press itself. */
const isTyping = (target: EventTarget | null) =>
	target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
const isButton = (target: EventTarget | null) => target instanceof HTMLButtonElement;

/**
 * Keyboard of the edit mode, wherever the focus is: Cmd/Ctrl+Z undoes the last corner (drawing) or
 * the last adjustment (editing), Enter closes the outline. Terra Draw also reads Enter and Escape,
 * but only while the map has the focus.
 */
export function useDrawingShortcuts(phase: DrawingPhase, actions: DrawingActions): void {
	const actionsRef = useRef(actions);
	actionsRef.current = actions;

	useEffect(() => {
		if (phase === 'idle') return undefined;

		const onKeyDown = (event: KeyboardEvent) => {
			if (isTyping(event.target)) return;

			const undo = (event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'z';

			if (undo) {
				event.preventDefault();

				if (phase === 'drawing') actionsRef.current.undoPoint();
				else actionsRef.current.undoEdit();
			} else if (event.key === 'Enter' && phase === 'drawing' && !isButton(event.target)) {
				actionsRef.current.finishOutline();
			}
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [phase]);
}
