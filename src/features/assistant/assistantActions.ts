import axios from 'axios';
import {
	formatTurnTime,
	mapMessageDtoToTurn,
	stampConfirmation,
	type AssistantConversationSummary,
	type ConversationTurn,
	type SendAssistantMessageErrorData
} from '@/core/assistant/domain/AssistantTypes';
import { assistantRepository } from '@/core/assistant/infrastructure/repositories/ApiAssistantRepository';
import { usedWriteTool } from '@/core/assistant/domain/assistantWrites';
import { queryClient } from '@/app/queryClient';
import {
	conversationStore,
	getInFlightCount,
	latestAssistantTurnId,
	MAX_CONCURRENT_REQUESTS,
	newLocalId
} from './conversationStore';

let listFetchPromise: { companyId: number; promise: Promise<void> } | null = null;
const loadingDetails = new Set<string>();

function isAbortError(error: unknown): boolean {
	if (axios.isCancel(error)) return true;

	const err = error as { name?: string; code?: string } | null;
	return err?.name === 'CanceledError' || err?.name === 'AbortError' || err?.code === 'ERR_CANCELED';
}

function formatApiError(error: unknown): string {
	const response = (error as { response?: { status?: number; data?: { message?: string } } })?.response;
	const message = response?.data?.message;

	if (response?.status === 429) {
		return 'Hiciste muchas consultas seguidas. Esperá un minuto y probá de nuevo.';
	}

	if (typeof message === 'string' && message.trim() !== '') {
		return message;
	}

	if ((error as { code?: string })?.code === 'ECONNABORTED') {
		return 'La consulta tardó demasiado. Probá con una pregunta más acotada.';
	}

	return 'No pude comunicarme con el asistente. Probá de nuevo en un momento.';
}

function extract502ErrorData(error: unknown): SendAssistantMessageErrorData | null {
	const response = (
		error as { response?: { status?: number; data?: { data?: Partial<SendAssistantMessageErrorData> } } }
	)?.response;

	if (response?.status !== 502) return null;

	const data = response.data?.data;

	if (!data?.conversation || !data?.user_message || !data?.error_message) return null;

	return data as SendAssistantMessageErrorData;
}

function replaceOptimisticAndAppend(
	turns: ConversationTurn[],
	optimisticId: string,
	persistedUserTurn: ConversationTurn,
	replyTurn: ConversationTurn
): ConversationTurn[] {
	const hasOptimistic = turns.some((t) => t.id === optimisticId);
	const base = hasOptimistic
		? turns.map((t) => (t.id === optimisticId ? persistedUserTurn : t))
		: [...turns, persistedUserTurn];

	return [...base, replyTurn];
}

export async function hydrateConversationsList(companyId: number, force = false): Promise<void> {
	const snap = conversationStore.getSnapshot();

	if (snap.companyId !== companyId) return;

	if (!force && snap.listLoaded) return;

	if (listFetchPromise && listFetchPromise.companyId === companyId) {
		return listFetchPromise.promise;
	}

	conversationStore.setListLoading(true, null);

	const promise = assistantRepository
		.listConversations({ archived: false, limit: 50 })
		.then((summaries) => {
			conversationStore.hydrateList(companyId, summaries);
		})
		.catch((error) => {
			if (conversationStore.getSnapshot().companyId !== companyId) return;

			conversationStore.setListLoading(false, formatApiError(error));
			conversationStore.ensureActiveThread();
		})
		.finally(() => {
			if (listFetchPromise?.companyId === companyId) {
				listFetchPromise = null;
			}
		});

	listFetchPromise = { companyId, promise };
	return promise;
}

export async function loadThreadMessages(conversationId: string): Promise<void> {
	const snap = conversationStore.getSnapshot();
	const companyId = snap.companyId;
	const thread = snap.threads[conversationId];

	if (!companyId || !thread || !thread.persisted || thread.loadedMessages || thread.loadingMessages) {
		return;
	}

	const key = `${companyId}:${conversationId}`;

	if (loadingDetails.has(key)) return;

	loadingDetails.add(key);
	conversationStore.patchThread(conversationId, { loadingMessages: true, error: null });

	try {
		const detail = await assistantRepository.getConversation(conversationId);
		const current = conversationStore.getSnapshot();

		if (current.companyId !== companyId) return;

		const live = current.threads[conversationId];

		if (!live || live.pending) return;

		const turns = detail.messages.map(mapMessageDtoToTurn);
		conversationStore.patchThread(conversationId, {
			title: detail.title,
			lastMessageAt: detail.last_message_at,
			archivedAt: detail.archived_at,
			createdAt: detail.created_at,
			updatedAt: detail.updated_at,
			turns,
			selectedAnswerId: latestAssistantTurnId(turns),
			loadedMessages: true,
			loadingMessages: false,
			error: null
		});
	} catch (error) {
		if (conversationStore.getSnapshot().companyId !== companyId) return;

		conversationStore.patchThread(conversationId, {
			loadingMessages: false,
			error: formatApiError(error)
		});
	} finally {
		loadingDetails.delete(key);
	}
}

export async function openPersistedConversation(conversationId: string): Promise<boolean> {
	const snap = conversationStore.getSnapshot();
	const companyId = snap.companyId;

	if (!companyId) return false;

	if (snap.threads[conversationId]) {
		conversationStore.selectTab(conversationId);
		void loadThreadMessages(conversationId);
		return true;
	}

	try {
		const detail = await assistantRepository.getConversation(conversationId);

		if (conversationStore.getSnapshot().companyId !== companyId) return false;

		const turns = detail.messages.map(mapMessageDtoToTurn);
		conversationStore.upsertSummary(detail, true, false);
		conversationStore.patchThread(detail.id, {
			turns,
			selectedAnswerId: latestAssistantTurnId(turns),
			loadedMessages: true,
			loadingMessages: false,
			unread: false,
			error: null
		});
		return true;
	} catch {
		return false;
	}
}

export function cancelThreadRequest(threadId: string): void {
	const wasPending = conversationStore.cancelThread(threadId);

	if (wasPending) {
		conversationStore.appendTurn(threadId, {
			id: newLocalId('cancel-'),
			role: 'error',
			message: 'Consulta detenida por el usuario.',
			at: formatTurnTime()
		});
	}
}

export async function sendThreadMessage(requestedId: string | null, rawQuestion: string): Promise<void> {
	const text = rawQuestion.trim();

	if (!text) return;

	const initialSnap = conversationStore.getSnapshot();
	const companyId = initialSnap.companyId;

	if (companyId === null) return;

	const targetId = requestedId ?? conversationStore.ensureActiveThread();
	const snap = conversationStore.getSnapshot();
	const thread = snap.threads[targetId];

	if (!thread || thread.pending || thread.archivedAt) return;

	if (getInFlightCount(snap) >= MAX_CONCURRENT_REQUESTS) return;

	const requestId = newLocalId('req-');
	const optimisticId = newLocalId('opt-');
	const controller = new AbortController();
	let activeThreadId = targetId;

	conversationStore.registerController(activeThreadId, requestId, controller);
	conversationStore.patchThread(activeThreadId, {
		turns: [...thread.turns, { id: optimisticId, role: 'user', text, at: formatTurnTime() }],
		draft: '',
		pending: true,
		error: null,
		activeRequestId: requestId
	});

	try {
		if (!thread.persisted) {
			const created: AssistantConversationSummary = await assistantRepository.createConversation();

			if (
				controller.signal.aborted ||
				!conversationStore.isRequestCurrent(companyId, activeThreadId, requestId)
			) {
				return;
			}

			const migrated = conversationStore.migrateDraftToPersisted(activeThreadId, created);

			if (!migrated) return;

			activeThreadId = created.id;
		}

		const result = await assistantRepository.sendMessage(activeThreadId, text, controller.signal);

		// A write by the assistant (a tacto, a weighing, a closing…) changes what the open screen
		// shows: its queries reload, whatever thread or company the reply lands in.
		if (result.assistant_message.tools_used && usedWriteTool(result.assistant_message.tools_used)) {
			void queryClient.invalidateQueries();
		}

		if (!conversationStore.isRequestCurrent(companyId, activeThreadId, requestId)) return;

		const liveSnap = conversationStore.getSnapshot();
		const liveThread = liveSnap.threads[activeThreadId];

		if (!liveThread) return;

		const userTurn = mapMessageDtoToTurn(result.user_message);
		const assistantTurn = mapMessageDtoToTurn(result.assistant_message);
		const nextTurns = replaceOptimisticAndAppend(
			stampConfirmation(liveThread.turns, result.resolved_confirmation),
			optimisticId,
			userTurn,
			assistantTurn
		);
		const isBackground = liveSnap.activeId !== activeThreadId;

		conversationStore.upsertSummary(result.conversation, false, true);
		conversationStore.patchThread(activeThreadId, {
			turns: nextTurns,
			selectedAnswerId: assistantTurn.id,
			pending: false,
			activeRequestId: null,
			loadedMessages: true,
			error: null,
			unread: isBackground ? true : liveThread.unread
		});
	} catch (error) {
		if (isAbortError(error) || !conversationStore.isRequestCurrent(companyId, activeThreadId, requestId)) {
			return;
		}

		const liveSnap = conversationStore.getSnapshot();
		const liveThread = liveSnap.threads[activeThreadId];

		if (!liveThread) return;

		const isBackground = liveSnap.activeId !== activeThreadId;
		const error502 = extract502ErrorData(error);

		if (error502) {
			const userTurn = mapMessageDtoToTurn(error502.user_message);
			const errorTurn = mapMessageDtoToTurn(error502.error_message);
			conversationStore.upsertSummary(error502.conversation, false, true);
			conversationStore.patchThread(activeThreadId, {
				turns: replaceOptimisticAndAppend(
					stampConfirmation(liveThread.turns, error502.resolved_confirmation),
					optimisticId,
					userTurn,
					errorTurn
				),
				pending: false,
				activeRequestId: null,
				unread: isBackground ? true : liveThread.unread
			});
			return;
		}

		const status = (error as { response?: { status?: number } })?.response?.status;
		const baseTurns =
			status === 422 ? liveThread.turns.filter((turn) => turn.id !== optimisticId) : liveThread.turns;

		conversationStore.patchThread(activeThreadId, {
			turns: [
				...baseTurns,
				{ id: newLocalId('err-'), role: 'error', message: formatApiError(error), at: formatTurnTime() }
			],
			pending: false,
			activeRequestId: null,
			unread: isBackground ? true : liveThread.unread
		});
	} finally {
		conversationStore.releaseController(activeThreadId, requestId);
	}
}
