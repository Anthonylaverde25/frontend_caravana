import type {
	AssistantConversationDetail,
	AssistantConversationSummary,
	AssistantHistoryMessage,
	AssistantResponse,
	ListConversationsParams,
	SendAssistantMessageResult,
	UpdateConversationParams
} from './AssistantTypes';

export interface IAssistantRepository {
	/** Legacy stateless turn: the previous turns as text plus the new question, oldest first. */
	ask(messages: AssistantHistoryMessage[]): Promise<AssistantResponse>;

	/** Lists persisted conversations for the authenticated user and active company. */
	listConversations(params?: ListConversationsParams): Promise<AssistantConversationSummary[]>;

	/** Creates a new persisted conversation in the active company. */
	createConversation(title?: string): Promise<AssistantConversationSummary>;

	/** Loads a persisted conversation along with its full message list. */
	getConversation(conversationId: string): Promise<AssistantConversationDetail>;

	/** Renames or archives/unarchives a persisted conversation. */
	updateConversation(
		conversationId: string,
		payload: UpdateConversationParams
	): Promise<AssistantConversationSummary>;

	/** Permanently deletes a persisted conversation. */
	deleteConversation(conversationId: string): Promise<void>;

	/** Sends a user message to a persisted conversation and returns both persisted turns. */
	sendMessage(conversationId: string, message: string, signal?: AbortSignal): Promise<SendAssistantMessageResult>;
}
