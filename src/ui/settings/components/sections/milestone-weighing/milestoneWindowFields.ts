/** The four limits of a milestone's scale, in days, in the order the stages run. */
export type WindowField = 'on_time_days' | 'late_days' | 'critical_days' | 'last_warning_days';

export const WINDOW_FIELDS: { key: WindowField; label: string }[] = [
	{ key: 'on_time_days', label: 'En plazo hasta' },
	{ key: 'late_days', label: 'Atrasado hasta' },
	{ key: 'critical_days', label: 'Crítico hasta' },
	{ key: 'last_warning_days', label: 'Último aviso hasta' }
];
