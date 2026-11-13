import type { TaskUrgency } from '@/features/tasks/types';

export const URGENCY_OPTIONS: { value: TaskUrgency; label: string; color: 'default' | 'warning' | 'error' }[] = [
	{ value: 'not_urgent', label: 'No urgente', color: 'default' },
	{ value: 'urgent', label: 'Urgente', color: 'warning' },
	{ value: 'very_urgent', label: 'Muy urgente', color: 'error' }
];

export const urgencyOf = (value: TaskUrgency) => URGENCY_OPTIONS.find((o) => o.value === value) ?? URGENCY_OPTIONS[0];

/** 2026-11-20 → 20/11/2026 */
export const formatDay = (day: string | null) => (day ? day.slice(0, 10).split('-').reverse().join('/') : '—');
