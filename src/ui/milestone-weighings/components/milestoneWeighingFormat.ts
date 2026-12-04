import type {
	MilestoneWeighingStage,
	WeighingIncidentType,
	WeighingMilestone
} from '@/features/milestone-weighings/types';

export const formatDay = (value: string | null | undefined): string => {
	const text = (value ?? '').slice(0, 10);
	return text.length === 10 ? `${text.slice(8, 10)}/${text.slice(5, 7)}/${text.slice(0, 4)}` : '—';
};

export const weightLabel = (milestone: WeighingMilestone): string =>
	milestone === 'BIRTH' ? 'peso al nacer' : 'peso de destete';

export const eventLabel = (milestone: WeighingMilestone): string => (milestone === 'BIRTH' ? 'Nació' : 'Destetada');

/** The chip colour of each stage: calm while in time, louder as the scale runs out. */
export const STAGE_COLORS: Record<MilestoneWeighingStage, 'success' | 'info' | 'warning' | 'error' | 'default'> = {
	ON_TIME: 'success',
	LATE: 'info',
	CRITICAL: 'warning',
	LAST_WARNING: 'error',
	EXPIRED: 'default'
};

export const STAGE_LABELS: Record<MilestoneWeighingStage, string> = {
	ON_TIME: 'En plazo',
	LATE: 'Atrasado',
	CRITICAL: 'Crítico',
	LAST_WARNING: 'Último aviso',
	EXPIRED: 'Vencido'
};

export const INCIDENT_TYPES: { value: WeighingIncidentType; label: string }[] = [
	{ value: 'SCALE_BROKEN', label: 'Balanza descompuesta' },
	{ value: 'NO_SCALE', label: 'No había balanza' },
	{ value: 'ANIMAL_NOT_WEIGHABLE', label: 'No se pudo pesar' },
	{ value: 'OTHER', label: 'Otro' }
];
