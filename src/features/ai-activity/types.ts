/** The door an AI write came through. */
export type AiChannelCode = 'assistant' | 'mcp' | 'whatsapp';

export type AiWriteActionCode =
	| 'weighing.record'
	| 'category.change'
	| 'death.record'
	| 'consumption.record'
	| 'task.create'
	| 'task.update'
	| 'tacto.diagnose'
	| 'service_order.close'
	| 'service_order.bulls_withdraw'
	| 'entry_dte.load'
	| 'entry_dte.correct'
	| 'entry.receive'
	| 'entry.identify'
	| 'birth.register'
	| 'calf.tag'
	| 'abortion.record'
	| 'weaning.register'
	| 'weaning.execute'
	| 'paddock.move'
	| 'paddock.rotate'
	| 'batch.weighing'
	| 'paddock.weighing'
	| 'service_order.unplanned'
	| 'batch.breeding_step';

/** The record an AI write touched, as a person finds it. */
export type AiWriteSubjectType = 'caravan' | 'item_document' | 'service_order' | 'entry_order' | 'task' | 'batch';

/** One record created or changed by an AI channel (GET /ai-activity). */
export interface AiClientWrite {
	id: number;
	/** Shared by every record of one request (e.g. the vientres of one dictated tacto). */
	operation_id: string;
	channel: { code: AiChannelCode; label: string };
	action: { code: AiWriteActionCode; label: string };
	subject: { type: AiWriteSubjectType; id: number; label: string };
	summary: string;
	details: Record<string, unknown> | null;
	/** Who asked the AI; null once the user was removed. */
	user: { id: number; name: string | null } | null;
	/** The MCP or WhatsApp connection; null for the in-app assistant. */
	connection: { id: number; name: string | null } | null;
	created_at: string;
}

export interface AiClientWriteFilters {
	channel?: AiChannelCode;
	action?: AiWriteActionCode;
	from?: string;
	to?: string;
	search?: string;
	page: number;
	per_page: number;
}

export interface AiClientWritePage {
	items: AiClientWrite[];
	total: number;
	page: number;
	lastPage: number;
	/** Per channel, under every filter but the channel itself (the counts of the channel toggles). */
	channelCounts: Record<AiChannelCode, number>;
}
