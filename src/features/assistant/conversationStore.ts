import type {
	AssistantBlock,
	AssistantConversationSummary,
	AssistantHistoryMessage,
	ConversationTurn
} from '@/core/assistant/domain/AssistantTypes';
import { loadStoredTabs, saveStoredTabs } from './conversationTabStorage';

export const MAX_CONCURRENT_REQUESTS = 3;
export const DEFAULT_DRAFT_TITLE = 'Nueva conversación';

export interface ThreadState {
	id: string;
	persisted: boolean;
	title: string;
	turns: ConversationTurn[];
	pending: boolean;
	loadingMessages: boolean;
	loadedMessages: boolean;
	error: string | null;
	selectedAnswerId: string | null;
	draft: string;
	unread: boolean;
	lastMessageAt: string | null;
	archivedAt: string | null;
	createdAt: string | null;
	updatedAt: string | null;
	activeRequestId: string | null;
}

export interface ConversationStoreState {
	companyId: number | null;
	conversationsOrder: string[];
	openTabIds: string[];
	activeId: string | null;
	threads: Record<string, ThreadState>;
	listLoading: boolean;
	listLoaded: boolean;
	listError: string | null;
}

type Listener = () => void;

interface ActiveController {
	requestId: string;
	controller: AbortController;
}

const controllers = new Map<string, ActiveController>();
const listeners = new Set<Listener>();

const createEmptyState = (companyId: number | null): ConversationStoreState => ({
	companyId,
	conversationsOrder: [],
	openTabIds: [],
	activeId: null,
	threads: {},
	listLoading: false,
	listLoaded: false,
	listError: null
});

let state: ConversationStoreState = createEmptyState(null);

export const newLocalId = (prefix = ''): string => `${prefix}${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function createDraftThread(id = newLocalId('draft-')): ThreadState {
	return {
		id,
		persisted: false,
		title: DEFAULT_DRAFT_TITLE,
		turns: [],
		pending: false,
		loadingMessages: false,
		loadedMessages: true,
		error: null,
		selectedAnswerId: null,
		draft: '',
		unread: false,
		lastMessageAt: null,
		archivedAt: null,
		createdAt: null,
		updatedAt: null,
		activeRequestId: null
	};
}

function threadFromSummary(summary: AssistantConversationSummary, existing?: ThreadState): ThreadState {
	if (existing) {
		return {
			...existing,
			persisted: true,
			title: summary.title,
			lastMessageAt: summary.last_message_at,
			archivedAt: summary.archived_at,
			createdAt: summary.created_at,
			updatedAt: summary.updated_at
		};
	}

	return {
		id: summary.id,
		persisted: true,
		title: summary.title,
		turns: [],
		pending: false,
		loadingMessages: false,
		loadedMessages: false,
		error: null,
		selectedAnswerId: null,
		draft: '',
		unread: false,
		lastMessageAt: summary.last_message_at,
		archivedAt: summary.archived_at,
		createdAt: summary.created_at,
		updatedAt: summary.updated_at,
		activeRequestId: null
	};
}

function emit(next: ConversationStoreState, persistTabs = false): void {
	state = next;

	if (persistTabs && next.companyId !== null) {
		saveStoredTabs(next.companyId, next.openTabIds, next.activeId);
	}

	listeners.forEach((listener) => listener());
}

function abortAllControllers(): void {
	controllers.forEach(({ controller }) => controller.abort());
	controllers.clear();
}

export function getInFlightCount(snapshot: ConversationStoreState = state): number {
	let count = 0;

	Object.values(snapshot.threads).forEach((thread) => {
		if (thread.pending) count += 1;
	});

	return count;
}

export function latestAssistantTurnId(turns: ConversationTurn[]): string | null {
	for (let i = turns.length - 1; i >= 0; i -= 1) {
		if (turns[i].role === 'assistant') return turns[i].id;
	}

	return null;
}

export const conversationStore = {
	subscribe(listener: Listener): () => void {
		listeners.add(listener);
		return () => listeners.delete(listener);
	},

	getSnapshot(): ConversationStoreState {
		return state;
	},

	bindCompany(companyId: number | null): void {
		if (state.companyId === companyId) return;

		abortAllControllers();
		emit(createEmptyState(companyId));
	},

	setListLoading(loading: boolean, error: string | null = null): void {
		emit({ ...state, listLoading: loading, listError: error });
	},

	hydrateList(companyId: number, summaries: AssistantConversationSummary[]): void {
		if (state.companyId !== companyId) return;

		const nextThreads: Record<string, ThreadState> = {};

		// Keep any local drafts or already-open archived threads.
		Object.values(state.threads).forEach((thread) => {
			if (!thread.persisted || state.openTabIds.includes(thread.id)) {
				nextThreads[thread.id] = thread;
			}
		});

		const order: string[] = [];
		summaries.forEach((summary) => {
			nextThreads[summary.id] = threadFromSummary(summary, nextThreads[summary.id]);
			order.push(summary.id);
		});

		let nextOpenTabs = state.openTabIds.filter((id) => Boolean(nextThreads[id]));
		let nextActiveId = state.activeId && nextThreads[state.activeId] ? state.activeId : null;

		if (!state.listLoaded) {
			const stored = loadStoredTabs(companyId);
			stored.openTabIds.forEach((id) => {
				if (nextThreads[id] && !nextOpenTabs.includes(id)) {
					nextOpenTabs = [...nextOpenTabs, id];
				}
			});

			if (!nextActiveId && stored.activeId && nextOpenTabs.includes(stored.activeId)) {
				nextActiveId = stored.activeId;
			}
		}

		if (nextOpenTabs.length === 0) {
			const draft = createDraftThread();
			nextThreads[draft.id] = draft;
			nextOpenTabs = [draft.id];
			nextActiveId = draft.id;
		} else if (!nextActiveId) {
			nextActiveId = nextOpenTabs[0];
		}

		emit(
			{
				...state,
				threads: nextThreads,
				conversationsOrder: order,
				openTabIds: nextOpenTabs,
				activeId: nextActiveId,
				listLoading: false,
				listLoaded: true,
				listError: null
			},
			true
		);
	},

	ensureActiveThread(): string {
		if (state.activeId && state.threads[state.activeId]) return state.activeId;

		if (state.openTabIds.length > 0 && state.threads[state.openTabIds[0]]) {
			const id = state.openTabIds[0];
			emit({ ...state, activeId: id }, true);
			return id;
		}

		return this.createDraftTab();
	},

	createDraftTab(): string {
		const draft = createDraftThread();
		emit(
			{
				...state,
				threads: { ...state.threads, [draft.id]: draft },
				openTabIds: [...state.openTabIds, draft.id],
				activeId: draft.id
			},
			true
		);
		return draft.id;
	},

	selectTab(id: string): void {
		const thread = state.threads[id];

		if (!thread) return;

		const openTabIds = state.openTabIds.includes(id) ? state.openTabIds : [...state.openTabIds, id];
		const updatedThread = thread.unread ? { ...thread, unread: false } : thread;

		emit(
			{
				...state,
				openTabIds,
				activeId: id,
				threads: updatedThread === thread ? state.threads : { ...state.threads, [id]: updatedThread }
			},
			true
		);
	},

	upsertSummary(summary: AssistantConversationSummary, openInTab = false, promoteTop = false): void {
		const updated = threadFromSummary(summary, state.threads[summary.id]);
		const inOrder = state.conversationsOrder.includes(summary.id);
		let nextOrder = state.conversationsOrder;

		if (summary.archived_at) {
			nextOrder = nextOrder.filter((id) => id !== summary.id);
		} else if (promoteTop) {
			nextOrder = [summary.id, ...nextOrder.filter((id) => id !== summary.id)];
		} else if (!inOrder) {
			nextOrder = [summary.id, ...nextOrder];
		}

		const nextOpen =
			openInTab && !state.openTabIds.includes(summary.id) ? [...state.openTabIds, summary.id] : state.openTabIds;

		emit(
			{
				...state,
				threads: { ...state.threads, [summary.id]: updated },
				conversationsOrder: nextOrder,
				openTabIds: nextOpen,
				activeId: openInTab ? summary.id : state.activeId
			},
			openInTab
		);
	},

	/** keepRunning: a saved conversation keeps answering with its tab closed; it is reopened from the history. */
	closeTab(id: string, keepRunning = false): void {
		const closing = state.threads[id];

		if (!keepRunning || !closing?.persisted) this.cancelThread(id);

		const remaining = state.openTabIds.filter((tabId) => tabId !== id);
		const target = state.threads[id];
		const nextThreads = { ...state.threads };

		if (target && !target.persisted) {
			delete nextThreads[id];
		}

		if (remaining.length === 0) {
			const draft = createDraftThread();
			nextThreads[draft.id] = draft;
			emit({ ...state, threads: nextThreads, openTabIds: [draft.id], activeId: draft.id }, true);
			return;
		}

		let nextActiveId = state.activeId;

		if (state.activeId === id) {
			const closedIndex = state.openTabIds.indexOf(id);
			const fallbackIndex = Math.max(0, Math.min(closedIndex, remaining.length - 1));
			nextActiveId = remaining[fallbackIndex];
		}

		if (nextActiveId && nextThreads[nextActiveId]?.unread) {
			nextThreads[nextActiveId] = { ...nextThreads[nextActiveId], unread: false };
		}

		emit({ ...state, threads: nextThreads, openTabIds: remaining, activeId: nextActiveId }, true);
	},

	removeConversation(id: string): void {
		this.cancelThread(id);

		const nextOrder = state.conversationsOrder.filter((item) => item !== id);
		const nextOpen = state.openTabIds.filter((tabId) => tabId !== id);
		const nextThreads = { ...state.threads };
		delete nextThreads[id];

		if (nextOpen.length === 0) {
			const draft = createDraftThread();
			nextThreads[draft.id] = draft;
			emit(
				{
					...state,
					threads: nextThreads,
					conversationsOrder: nextOrder,
					openTabIds: [draft.id],
					activeId: draft.id
				},
				true
			);
			return;
		}

		const nextActiveId = state.activeId === id ? nextOpen[0] : state.activeId;
		emit(
			{
				...state,
				threads: nextThreads,
				conversationsOrder: nextOrder,
				openTabIds: nextOpen,
				activeId: nextActiveId
			},
			true
		);
	},

	patchThread(id: string, patch: Partial<ThreadState>): void {
		const existing = state.threads[id];

		if (!existing) return;

		emit({ ...state, threads: { ...state.threads, [id]: { ...existing, ...patch } } });
	},

	migrateDraftToPersisted(draftId: string, summary: AssistantConversationSummary): boolean {
		const draft = state.threads[draftId];

		if (!draft) return false;

		const ctrl = controllers.get(draftId);

		if (ctrl) {
			controllers.delete(draftId);
			controllers.set(summary.id, ctrl);
		}

		const migrated: ThreadState = {
			...draft,
			id: summary.id,
			persisted: true,
			title: summary.title,
			lastMessageAt: summary.last_message_at,
			archivedAt: summary.archived_at,
			createdAt: summary.created_at,
			updatedAt: summary.updated_at,
			loadedMessages: true
		};

		const nextThreads = { ...state.threads };
		delete nextThreads[draftId];
		nextThreads[summary.id] = migrated;

		const nextOpen = state.openTabIds.map((tabId) => (tabId === draftId ? summary.id : tabId));
		const nextOrder = [summary.id, ...state.conversationsOrder.filter((id) => id !== summary.id)];

		emit(
			{
				...state,
				threads: nextThreads,
				openTabIds: nextOpen,
				conversationsOrder: nextOrder,
				activeId: state.activeId === draftId ? summary.id : state.activeId
			},
			true
		);
		return true;
	},

	registerController(threadId: string, requestId: string, controller: AbortController): void {
		controllers.set(threadId, { requestId, controller });
	},

	releaseController(threadId: string, requestId: string): void {
		const entry = controllers.get(threadId);

		if (entry && entry.requestId === requestId) {
			controllers.delete(threadId);
		}
	},

	isRequestCurrent(companyId: number | null, threadId: string, requestId: string): boolean {
		if (state.companyId !== companyId) return false;

		const thread = state.threads[threadId];
		return Boolean(thread && thread.activeRequestId === requestId);
	},

	cancelThread(threadId: string): boolean {
		const entry = controllers.get(threadId);

		if (entry) {
			controllers.delete(threadId);
			entry.controller.abort();
		}

		const thread = state.threads[threadId];

		if (!thread || !thread.pending) return false;

		emit({
			...state,
			threads: {
				...state.threads,
				[threadId]: {
					...thread,
					pending: false,
					activeRequestId: null
				}
			}
		});
		return true;
	},

	appendTurn(threadId: string, turn: ConversationTurn): void {
		const thread = state.threads[threadId];

		if (!thread) return;

		emit({
			...state,
			threads: {
				...state.threads,
				[threadId]: {
					...thread,
					turns: [...thread.turns, turn],
					selectedAnswerId: turn.role === 'assistant' ? turn.id : thread.selectedAnswerId
				}
			}
		});
	},

	selectAnswer(threadId: string, answerId: string): void {
		this.patchThread(threadId, { selectedAnswerId: answerId });
	},

	setDraft(threadId: string, draft: string): void {
		this.patchThread(threadId, { draft });
	}
};

/** Legacy text-history helper retained for backwards compatibility with stateless ask(). */
const HISTORY_TURNS = 20;

function describeBlock(block: AssistantBlock): string | null {
	switch (block.type) {
		case 'text':
			return block.markdown;
		case 'table':
			return `[Se mostró la tabla "${block.title ?? 'sin título'}" con ${block.rows.length} de ${block.total_rows} filas]`;
		case 'kpis':
			return `[Se mostraron indicadores: ${block.items.map((item) => `${item.label} = ${item.value ?? '—'}${item.unit ? ` ${item.unit}` : ''}`).join('; ')}]`;
		case 'chart':
			return `[Se mostró el gráfico "${block.title}" (${block.kind}, ${block.rows.length} puntos${block.n != null ? `, n = ${block.n}` : ''})]`;
		case 'timeline':
			return `[Se mostró la línea de tiempo "${block.title}" con ${block.events.length} eventos]`;
		case 'paddock_map':
			return `[Se mostró el mapa "${block.title}" con ${block.paddocks.length} potreros]`;
		case 'action':
			return null;
		default:
			return null;
	}
}

export function toHistory(turns: ConversationTurn[]): AssistantHistoryMessage[] {
	return turns.slice(-HISTORY_TURNS).flatMap((turn): AssistantHistoryMessage[] => {
		if (turn.role === 'user') return [{ role: 'user', content: turn.text }];

		if (turn.role === 'assistant') {
			const content = turn.response.blocks.map(describeBlock).filter(Boolean).join('\n').slice(0, 4000);
			return content ? [{ role: 'assistant', content }] : [];
		}

		return [];
	});
}
