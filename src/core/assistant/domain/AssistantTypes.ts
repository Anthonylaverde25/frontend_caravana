/**
 * Contract of the Virtual Assistant (mirrors ai-agent `app/assistant/schemas.py`).
 *
 * The assistant answers with typed blocks. Every figure inside a table or KPI block was copied by
 * code from what the API returned; the model only chose what to show.
 */

export type AssistantRole = 'user' | 'assistant';

export interface AssistantHistoryMessage {
	role: AssistantRole;
	content: string;
}

export interface TextBlock {
	type: 'text';
	markdown: string;
}

export interface KpiItem {
	label: string;
	value: number | string | null;
	unit?: string | null;
	n?: number | null;
}

export interface KpisBlock {
	type: 'kpis';
	title?: string | null;
	items: KpiItem[];
}

/** Entities a table cell can open in a detail drawer (mirrors ai-agent `EntityKind`). */
export type EntityKind =
	| 'caravan'
	| 'batch'
	| 'service_order'
	| 'entry_order'
	| 'birth_order'
	| 'transfer_order'
	| 'weaning_order'
	| 'exit_order'
	| 'item'
	| 'item_document'
	| 'warehouse'
	| 'fiscal_document'
	| 'animal_category'
	| 'item_category'
	/** Semen S-A: a lot of straws. */
	| 'semen_lot'
	| 'paddock';

/** Filter shared by a whole column, set by code: e.g. a category inside one batch's table. */
export interface EntityScope {
	batch_id?: number | null;
}

/** What a linked cell points at: the drawer to open and the record to load in it. */
export interface EntityRef {
	kind: EntityKind;
	id: number;
	/** The text of the clicked cell, shown while the record loads. */
	label?: string;
	scope?: EntityScope | null;
}

export interface TableColumn {
	key: string;
	label: string;
	/** Set when the cells of this column open an entity. */
	entity?: EntityKind | null;
	scope?: EntityScope | null;
}

export type TableCell = string | number | boolean | null;

export interface TableBlock {
	type: 'table';
	title?: string | null;
	columns: TableColumn[];
	rows: Record<string, TableCell>[];
	/** Aligned with rows: per row, the entity id behind each linked column. Absent in older answers. */
	refs?: Record<string, number>[] | null;
	total_rows: number;
}

export type ChartKind = 'bar' | 'line' | 'pie' | 'scatter' | 'histogram';

export interface ChartBlock {
	type: 'chart';
	title: string;
	kind: ChartKind;
	x: string;
	y: string[];
	series_by?: string | null;
	x_label?: string | null;
	y_label?: string | null;
	unit?: string | null;
	/** Sample size behind the chart. */
	n?: number | null;
	rows: Record<string, TableCell>[];
}

export interface TimelineEvent {
	date: string;
	kind: string;
	label: string;
	detail?: string | null;
}

export interface TimelineBlock {
	type: 'timeline';
	title: string;
	events: TimelineEvent[];
}

/** State of a drawn paddock when the answer was given. */
export interface PaddockMapItem {
	id: number;
	name: string;
	kind: 'PASTURE' | 'PEN';
	is_occupied: boolean;
	days_occupied: number | null;
	days_resting: number | null;
	rest_target_days: number | null;
	effective_rest_target_days: number | null;
	heads: number;
	heads_per_ha: number | null;
}

/** Paddocks on the satellite map. It never brings their location: the screen reads the outlines itself. */
export interface PaddockMapBlock {
	type: 'paddock_map';
	title: string;
	layer: 'occupancy' | 'load';
	/** Day the state belongs to (YYYY-MM-DD). */
	as_of: string;
	/** Null: every paddock alike. Otherwise the others are dimmed. */
	highlighted_ids: number[] | null;
	/** Names of the paddocks without an outline. */
	undrawn: string[];
	paddocks: PaddockMapItem[];
}

export interface ActionBlock {
	type: 'action';
	label: string;
	route: string;
}

/**
 * A write waiting for the user's yes. The backend keeps the exact write; the drawer only sends "Confirmar" or
 * "Cancelar" as the next message, and the backend stamps the outcome in `status`.
 */
export interface ConfirmationBlock {
	type: 'confirmation';
	summary: string;
	status?: ConfirmationStatus;
}

export interface ChoiceOption {
	/** The button text. */
	label: string;
	/** What the button sends as the user's next message: the answer named in full. */
	reply: string;
	/** The system suggests this one; without it no option stands out. */
	suggested?: boolean;
}

/**
 * A question answered by picking one of a few options. It records nothing: the drawer sends the chosen
 * option's `reply` as the next message, so the answer is the user's pick and never the model's reading.
 */
export interface ChoiceBlock {
	type: 'choice';
	question: string;
	/** What was already answered in the same review: «Hasta ahora: …». */
	answered?: string | null;
	options: ChoiceOption[];
}

export type AssistantBlock =
	| TextBlock
	| KpisBlock
	| TableBlock
	| ChartBlock
	| TimelineBlock
	| PaddockMapBlock
	| ActionBlock
	| ConfirmationBlock
	| ChoiceBlock;

/** How much room a block has: the drawer column or the workspace canvas. */
export type BlockSize = 'compact' | 'full';

export interface AssistantResponse {
	blocks: AssistantBlock[];
	tools_used: string[];
	/** True when at least one data tool answered: the reply rests on the user's records. */
	grounded: boolean;
	model?: string | null;
}

/** One entry of the conversation as the drawer shows it. */
export type ConversationTurn =
	| { id: string; role: 'user'; text: string; at: string }
	| { id: string; role: 'assistant'; response: AssistantResponse; at: string }
	| { id: string; role: 'error'; message: string; at: string };

/** Summary of a persisted conversation returned by the backend list and mutations. */
export interface AssistantConversationSummary {
	id: string;
	title: string;
	last_message_at: string | null;
	archived_at: string | null;
	created_at: string;
	updated_at: string;
}

/** Single persisted message returned by the backend conversation detail and send endpoints. */
export interface AssistantMessageDto {
	id: string;
	role: 'user' | 'assistant' | 'error';
	content: string;
	blocks: AssistantBlock[] | null;
	tools_used: string[] | null;
	grounded: boolean;
	model: string | null;
	created_at: string;
}

/** Full conversation payload with its ordered message history. */
export interface AssistantConversationDetail extends AssistantConversationSummary {
	messages: AssistantMessageDto[];
}

/** The previous reply's confirmation card that a message consumed, and how. */
/** confirmed: recorded · failed: confirmed but the system refused it · dismissed: cancelled. */
export type ConfirmationStatus = 'confirmed' | 'failed' | 'dismissed';

export interface ResolvedConfirmation {
	message_id: string;
	status: ConfirmationStatus;
}

/** Successful result of posting a message to a persisted conversation. */
export interface SendAssistantMessageResult {
	conversation: AssistantConversationSummary;
	user_message: AssistantMessageDto;
	assistant_message: AssistantMessageDto;
	resolved_confirmation?: ResolvedConfirmation | null;
}

/** Structured 502 error payload when the backend persists the failed turn. */
export interface SendAssistantMessageErrorData {
	conversation: AssistantConversationSummary;
	user_message: AssistantMessageDto;
	error_message: AssistantMessageDto;
	resolved_confirmation?: ResolvedConfirmation | null;
}

export interface ListConversationsParams {
	archived?: boolean;
	limit?: number;
	search?: string;
}

export interface UpdateConversationParams {
	title?: string;
	archived?: boolean;
}

/** Formats an ISO timestamp or Date as HH:MM for turn footers. */
export function formatTurnTime(value?: string | Date | null): string {
	const date = value instanceof Date ? value : value ? new Date(value) : new Date();

	if (Number.isNaN(date.getTime())) {
		return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	}

	return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/** Stamps the outcome the backend gave a confirmation card on the turn that carries it. */
export function stampConfirmation(
	turns: ConversationTurn[],
	resolved?: ResolvedConfirmation | null
): ConversationTurn[] {
	if (!resolved) return turns;

	return turns.map((turn) =>
		turn.role === 'assistant' && turn.id === resolved.message_id
			? {
					...turn,
					response: {
						...turn.response,
						blocks: turn.response.blocks.map((block) =>
							block.type === 'confirmation' ? { ...block, status: resolved.status } : block
						)
					}
				}
			: turn
	);
}

/** Maps a persisted backend message DTO into a UI ConversationTurn. */
export function mapMessageDtoToTurn(dto: AssistantMessageDto): ConversationTurn {
	const at = formatTurnTime(dto.created_at);

	if (dto.role === 'user') {
		return { id: dto.id, role: 'user', text: dto.content, at };
	}

	if (dto.role === 'error') {
		return { id: dto.id, role: 'error', message: dto.content, at };
	}

	const blocks: AssistantBlock[] =
		Array.isArray(dto.blocks) && dto.blocks.length > 0
			? dto.blocks
			: dto.content
				? [{ type: 'text', markdown: dto.content }]
				: [];

	return {
		id: dto.id,
		role: 'assistant',
		response: {
			blocks,
			tools_used: Array.isArray(dto.tools_used) ? dto.tools_used : [],
			grounded: Boolean(dto.grounded),
			model: dto.model ?? null
		},
		at
	};
}
