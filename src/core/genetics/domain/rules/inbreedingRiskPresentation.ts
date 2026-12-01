import type { InbreedingRisk, VitalStatus } from '../entities/Genetics';

export interface RiskVisualMeta {
	shortLabel: string;
	description: string;
	tone: 'success' | 'warning' | 'error' | 'info' | 'neutral';
	isAlert: boolean;
	isHighOrCritical: boolean;
}

export const INBREEDING_RISK_META: Record<InbreedingRisk, RiskVisualMeta> = {
	NONE: {
		shortLabel: 'Exogamia',
		description: 'Exogamia comprobada (sin ancestros comunes conocidos).',
		tone: 'success',
		isAlert: false,
		isHighOrCritical: false,
	},
	VERY_LOW: {
		shortLabel: 'Muy Bajo',
		description: 'Consanguinidad muy baja (≤ 3.125%).',
		tone: 'success',
		isAlert: false,
		isHighOrCritical: false,
	},
	MODERATE: {
		shortLabel: 'Moderado',
		description: 'Consanguinidad moderada (3.125% – 6.25%, ej. primos hermanos).',
		tone: 'warning',
		isAlert: true,
		isHighOrCritical: false,
	},
	HIGH: {
		shortLabel: 'Alto',
		description: 'Consanguinidad alta (6.25% – 12.5%, ej. medios hermanos).',
		tone: 'error',
		isAlert: true,
		isHighOrCritical: true,
	},
	CRITICAL: {
		shortLabel: 'Crítico',
		description: 'Consanguinidad crítica (> 12.5%, ej. padre × hija o hermanos completos).',
		tone: 'error',
		isAlert: true,
		isHighOrCritical: true,
	},
	UNKNOWN: {
		shortLabel: 'Pedigrí insuficiente',
		description: 'Falta al menos un progenitor conocido; no se puede calcular Fx.',
		tone: 'neutral',
		isAlert: false,
		isHighOrCritical: false,
	},
	PENDING_PATERNITY: {
		shortLabel: 'Paternidad pendiente',
		description: 'Padre sin confirmar con múltiples toros candidatos.',
		tone: 'info',
		isAlert: false,
		isHighOrCritical: false,
	},
};

export const VITAL_STATUS_LABELS: Record<VitalStatus, string> = {
	IN_HERD: 'En rodeo',
	EXTERNAL: 'Externo',
	DEAD: 'Muerto',
	EXITED: 'Egresado',
};

/**
 * Formats an inbreeding coefficient without ever turning missing/pending data into "0%".
 */
export function formatInbreedingValue(
	f: number | null,
	risk: InbreedingRisk,
	fMin?: number | null,
	fMax?: number | null
): string {
	if (risk === 'UNKNOWN') {
		return 'Sin datos';
	}
	if (risk === 'PENDING_PATERNITY') {
		if (fMin !== null && fMin !== undefined && fMax !== null && fMax !== undefined) {
			return fMin === fMax ? `${fMin}% (pend.)` : `${fMin}%–${fMax}%`;
		}
		return 'Pendiente';
	}
	if (f === null || f === undefined) {
		return 'Sin datos';
	}
	return `${f}%`;
}

/**
 * Formats a full badge label combining Fx (or range/status) with the human-readable risk label.
 */
export function formatInbreedingBadge(
	f: number | null,
	risk: InbreedingRisk,
	fMin?: number | null,
	fMax?: number | null
): string {
	const meta = INBREEDING_RISK_META[risk];
	if (risk === 'UNKNOWN') {
		return 'Sin datos (pedigrí insuficiente)';
	}
	if (risk === 'PENDING_PATERNITY') {
		const range = formatInbreedingValue(f, risk, fMin, fMax);
		return range === 'Pendiente' ? 'Paternidad pendiente' : `Paternidad pend. (${range})`;
	}
	const pct = formatInbreedingValue(f, risk);
	return `${pct} — ${meta.shortLabel}`;
}

export function isRiskAlert(risk: InbreedingRisk): boolean {
	return INBREEDING_RISK_META[risk].isAlert;
}

export function isHighOrCriticalRisk(risk: InbreedingRisk): boolean {
	return INBREEDING_RISK_META[risk].isHighOrCritical;
}
