import {
	INBREEDING_RISK_META,
	type InbreedingRisk,
	VITAL_STATUS_LABELS,
	type VitalStatus,
} from '@/core/genetics';

export interface RiskColorPalette {
	bg: string;
	border: string;
	text: string;
	solidBg: string;
	muiColor: 'success' | 'warning' | 'error' | 'info' | 'default';
}

export function getRiskPalette(risk: InbreedingRisk, isDark: boolean): RiskColorPalette {
	switch (risk) {
		case 'CRITICAL':
			return {
				bg: isDark ? 'rgba(239, 68, 68, 0.16)' : '#fef2f2',
				border: isDark ? 'rgba(239, 68, 68, 0.4)' : '#fca5a5',
				text: isDark ? '#f87171' : '#991b1b',
				solidBg: '#ef4444',
				muiColor: 'error',
			};
		case 'HIGH':
			return {
				bg: isDark ? 'rgba(234, 88, 12, 0.16)' : '#fff7ed',
				border: isDark ? 'rgba(234, 88, 12, 0.4)' : '#fdba74',
				text: isDark ? '#fb923c' : '#c2410c',
				solidBg: '#ea580c',
				muiColor: 'warning',
			};
		case 'MODERATE':
			return {
				bg: isDark ? 'rgba(202, 138, 4, 0.15)' : '#fefce8',
				border: isDark ? 'rgba(202, 138, 4, 0.4)' : '#fde047',
				text: isDark ? '#facc15' : '#854d0e',
				solidBg: '#ca8a04',
				muiColor: 'warning',
			};
		case 'VERY_LOW':
		case 'NONE':
			return {
				bg: isDark ? 'rgba(16, 126, 62, 0.15)' : '#e7f6ec',
				border: isDark ? 'rgba(16, 126, 62, 0.35)' : '#b0e4c1',
				text: isDark ? '#34d399' : '#107e3e',
				solidBg: '#22c55e',
				muiColor: 'success',
			};
		case 'PENDING_PATERNITY':
			return {
				bg: isDark ? 'rgba(14, 165, 233, 0.15)' : '#f0f9ff',
				border: isDark ? 'rgba(14, 165, 233, 0.35)' : '#bae6fd',
				text: isDark ? '#38bdf8' : '#0369a1',
				solidBg: '#0284c7',
				muiColor: 'info',
			};
		case 'UNKNOWN':
		default:
			return {
				bg: isDark ? 'rgba(148, 163, 184, 0.14)' : '#f1f5f9',
				border: isDark ? 'rgba(148, 163, 184, 0.3)' : '#cbd5e1',
				text: isDark ? '#cbd5e1' : '#475569',
				solidBg: '#64748b',
				muiColor: 'default',
			};
	}
}

export function getRiskShortLabel(risk: InbreedingRisk): string {
	return INBREEDING_RISK_META[risk].shortLabel;
}

export function getVitalStatusBadge(status: VitalStatus | null | undefined): {
	label: string;
	color: 'default' | 'error' | 'warning' | 'info' | 'success';
} | null {
	if (!status || status === 'IN_HERD') return null;
	if (status === 'DEAD') return { label: VITAL_STATUS_LABELS.DEAD, color: 'error' };
	if (status === 'EXITED') return { label: VITAL_STATUS_LABELS.EXITED, color: 'warning' };
	return { label: VITAL_STATUS_LABELS.EXTERNAL, color: 'info' };
}

export function formatNodeTag(identification: string | null | undefined, label: string | null | undefined): string {
	if (identification) return `#${identification}`;
	return label || 'Sin registro';
}
