import { BoardWidgetInstance, DashboardBoard } from '../types/dashboard.types';
import { SYSTEM_BOARDS } from '../registry/boardTemplates';

/** v8: integrated ops-critical-alerts as a draggable, resizable board widget. */
export const STORAGE_KEY = 'rxna_dashboard_boards_v8';
export const SYSTEM_OVERRIDE_KEY = 'rxna_dashboard_system_overrides_v8';

function isBoard(value: unknown): value is DashboardBoard {
	const b = value as DashboardBoard;

	return Boolean(b && typeof b.id === 'string' && typeof b.name === 'string' && Array.isArray(b.widgets) && b.scope);
}

/**
 * Boards saved before the service batch type was retired may still be scoped to 'SERVICE'.
 * That type no longer exists (a service is an order over a Cría batch), so they widen to all types.
 */
function withKnownBatchType(scope: DashboardBoard['scope']): DashboardBoard['scope'] {
	const code = scope.batchTypeCode as string | null;

	return code === 'SERVICE' ? { ...scope, batchTypeCode: null } : scope;
}

/** Saved user boards as stored; the hook drops widgets the library no longer renders. */
export function readUserBoards(): DashboardBoard[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		const parsed: unknown = raw ? JSON.parse(raw) : [];

		if (!Array.isArray(parsed)) return [];

		return parsed.filter(isBoard).map((b) => ({
			...b,
			isSystem: false,
			scope: withKnownBatchType(b.scope)
		}));
	} catch {
		return [];
	}
}

export function loadSystemOverrides(): Record<string, BoardWidgetInstance[]> {
	try {
		const raw = localStorage.getItem(SYSTEM_OVERRIDE_KEY);
		const parsed: unknown = raw ? JSON.parse(raw) : {};

		if (parsed && typeof parsed === 'object') {
			return parsed as Record<string, BoardWidgetInstance[]>;
		}

		return {};
	} catch {
		return {};
	}
}

export function saveUserBoards(boards: DashboardBoard[]): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
	} catch {
		// Storage can be unavailable (private mode)
	}
}

export function saveSystemOverrides(overrides: Record<string, BoardWidgetInstance[]>): void {
	try {
		localStorage.setItem(SYSTEM_OVERRIDE_KEY, JSON.stringify(overrides));
	} catch {
		// Storage can be unavailable
	}
}

/** Boards built from widgets; the reproductive one is a fixed view and takes no pinned widgets. */
const FIXED_VIEW_BOARDS = new Set(['sys_reproductive']);

export interface PinTarget {
	id: string;
	name: string;
	icon: string;
}

/** Boards a widget can be pinned to from outside the dashboard (e.g. an answer of XIMON). */
export function listPinTargets(): PinTarget[] {
	return [...SYSTEM_BOARDS, ...readUserBoards()]
		.filter((board) => !FIXED_VIEW_BOARDS.has(board.id))
		.map(({ id, name, icon }) => ({ id, name, icon }));
}

/**
 * Appends a widget to a saved board, outside the dashboard's edit flow. A system board without
 * overrides starts from its default layout. Returns false when the board no longer exists.
 */
export function appendWidgetToBoard(boardId: string, instance: BoardWidgetInstance): boolean {
	const system = SYSTEM_BOARDS.find((board) => board.id === boardId);

	if (system) {
		const overrides = loadSystemOverrides();
		const current = overrides[boardId] ?? system.widgets;
		saveSystemOverrides({ ...overrides, [boardId]: [...current, instance] });

		return true;
	}

	const boards = readUserBoards();

	if (!boards.some((board) => board.id === boardId)) return false;

	saveUserBoards(
		boards.map((board) => (board.id === boardId ? { ...board, widgets: [...board.widgets, instance] } : board))
	);

	return true;
}
