import axiosInstance from '@/utils/axios';
import type {
	AssistantConversationDetail,
	AssistantConversationSummary,
	AssistantHistoryMessage,
	AssistantResponse,
	ListConversationsParams,
	SendAssistantMessageResult,
	UpdateConversationParams
} from '../../domain/AssistantTypes';
import type { IAssistantRepository } from '../../domain/IAssistantRepository';

/** A turn may chain several API reads; the global 30 s axios timeout is too short for it. */
const ASSISTANT_TIMEOUT_MS = 130_000;

interface ApiEnvelope<T> {
	data: T;
}

/**
 * The assistant talks only to api-laravel, which authenticates the user, persists conversations,
 * and forwards turns to ai-agent. The token and X-Company-ID travel as global axios headers.
 */
export class ApiAssistantRepository implements IAssistantRepository {
	async ask(messages: AssistantHistoryMessage[]): Promise<AssistantResponse> {
		const response = await axiosInstance.post<AssistantResponse>(
			'/assistant/chat',
			{ messages },
			{ timeout: ASSISTANT_TIMEOUT_MS }
		);

		return response.data;
	}

	async listConversations(params?: ListConversationsParams): Promise<AssistantConversationSummary[]> {
		const query: Record<string, string | number> = {
			archived: params?.archived ? 1 : 0,
			limit: params?.limit ?? 50
		};

		if (params?.search && params.search.trim() !== '') {
			query.search = params.search.trim();
		}

		const response = await axiosInstance.get<ApiEnvelope<AssistantConversationSummary[]>>(
			'/assistant/conversations',
			{ params: query }
		);

		return response.data.data;
	}

	async createConversation(title?: string): Promise<AssistantConversationSummary> {
		const payload = title && title.trim() !== '' ? { title: title.trim() } : {};
		const response = await axiosInstance.post<ApiEnvelope<AssistantConversationSummary>>(
			'/assistant/conversations',
			payload
		);

		return response.data.data;
	}

	async getConversation(conversationId: string): Promise<AssistantConversationDetail> {
		const response = await axiosInstance.get<ApiEnvelope<AssistantConversationDetail>>(
			`/assistant/conversations/${encodeURIComponent(conversationId)}`
		);

		return response.data.data;
	}

	async updateConversation(
		conversationId: string,
		payload: UpdateConversationParams
	): Promise<AssistantConversationSummary> {
		const response = await axiosInstance.patch<ApiEnvelope<AssistantConversationSummary>>(
			`/assistant/conversations/${encodeURIComponent(conversationId)}`,
			payload
		);

		return response.data.data;
	}

	async deleteConversation(conversationId: string): Promise<void> {
		await axiosInstance.delete(`/assistant/conversations/${encodeURIComponent(conversationId)}`);
	}

	async sendMessage(
		conversationId: string,
		message: string,
		signal?: AbortSignal
	): Promise<SendAssistantMessageResult> {
		const response = await axiosInstance.post<ApiEnvelope<SendAssistantMessageResult>>(
			`/assistant/conversations/${encodeURIComponent(conversationId)}/messages`,
			{ message },
			{ timeout: ASSISTANT_TIMEOUT_MS, signal }
		);

		return response.data.data;
	}
}

export const assistantRepository = new ApiAssistantRepository();
