import { useEffect, useRef, useState } from 'react';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import type { AssistantConversationSummary } from '@/core/assistant/domain/AssistantTypes';
import { assistantRepository } from '@/core/assistant/infrastructure/repositories/ApiAssistantRepository';

export type HistoryFilter = 'active' | 'archived';

interface ConversationMutations {
	onRename: (id: string, title: string) => Promise<void>;
	onArchive: (id: string, archived: boolean) => Promise<void>;
	onDelete: (id: string) => Promise<void>;
}

/**
 * Saved conversations of the active company for the history page: debounced search, active/archived
 * filter, and rename / archive / delete that update the list in place. Stale responses (another
 * company, an older search) are dropped.
 */
export function useConversationHistory(filter: HistoryFilter, search: string, mutations: ConversationMutations) {
	const { activeCompanyId } = useCompany();
	const { enqueueSnackbar } = useSnackbar();
	const [items, setItems] = useState<AssistantConversationSummary[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [busyId, setBusyId] = useState<string | null>(null);

	const requestSeqRef = useRef(0);
	const activeCompanyRef = useRef<number | null>(activeCompanyId ?? null);
	activeCompanyRef.current = activeCompanyId ?? null;

	useEffect(() => {
		requestSeqRef.current += 1;
		setItems([]);
		setError(null);
		setBusyId(null);
		setLoading(false);
	}, [activeCompanyId]);

	useEffect(() => {
		if (activeCompanyId == null) return undefined;

		let cancelled = false;
		const seq = requestSeqRef.current + 1;
		requestSeqRef.current = seq;
		const isCurrent = () => !cancelled && requestSeqRef.current === seq;

		const timer = setTimeout(() => {
			setLoading(true);
			setError(null);

			void assistantRepository
				.listConversations({ archived: filter === 'archived', limit: 100, search })
				.then((result) => {
					if (isCurrent()) setItems(result);
				})
				.catch(() => {
					if (isCurrent()) setError('No se pudo cargar el historial de conversaciones.');
				})
				.finally(() => {
					if (isCurrent()) setLoading(false);
				});
		}, 200);

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [filter, search, activeCompanyId]);

	/** Runs a mutation on one row, then applies its result to the list unless the company changed. */
	const run = async (id: string, action: () => Promise<void>, apply: () => void, ok: string, fail: string) => {
		const companyId = activeCompanyRef.current;
		setBusyId(id);

		try {
			await action();

			if (activeCompanyRef.current !== companyId) return;

			apply();
			enqueueSnackbar(ok, { variant: 'success' });
		} catch {
			if (activeCompanyRef.current === companyId) enqueueSnackbar(fail, { variant: 'error' });
		} finally {
			if (activeCompanyRef.current === companyId) setBusyId(null);
		}
	};

	const rename = (id: string, title: string) =>
		run(
			id,
			() => mutations.onRename(id, title),
			() => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, title } : it))),
			'Conversación renombrada.',
			'No se pudo renombrar la conversación.'
		);

	const archiveToggle = (id: string, archived: boolean) =>
		run(
			id,
			() => mutations.onArchive(id, archived),
			() => setItems((prev) => prev.filter((it) => it.id !== id)),
			archived ? 'Conversación archivada.' : 'Conversación restaurada.',
			'No se pudo actualizar el estado de la conversación.'
		);

	const remove = (id: string) =>
		run(
			id,
			() => mutations.onDelete(id),
			() => setItems((prev) => prev.filter((it) => it.id !== id)),
			'Conversación eliminada.',
			'No se pudo eliminar la conversación.'
		);

	return { items, loading, error, busyId, rename, archiveToggle, remove };
}
