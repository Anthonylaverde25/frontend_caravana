import type { ServiceOrderJuntada } from '@/features/gestation/hooks/useServiceOrderJuntada';

interface RetireNoticeInput {
	orderCode: string;
	bullId: number;
	/** The order's bulls with their status; undefined where the caller does not load them. */
	males?: { male_caravan_id: number; status?: string }[];
	/** Undefined until it loads. */
	juntada?: ServiceOrderJuntada;
}

/**
 * What happens to the service when this bull leaves without a replacement: it goes on with the
 * order's other bulls; with the last one out, it goes on only in a juntada, with the other order's.
 */
export function retireNotice({ orderCode, bullId, males, juntada }: RetireNoticeInput): string {
	if (!males) {
		return 'La orden sigue abierta con los demás toros. Si era el último, agregue uno o cierre el servicio.';
	}

	const remaining = males.filter((m) => m.status === 'ACTIVE' && m.male_caravan_id !== bullId).length;

	if (remaining > 0) {
		return `El servicio sigue con ${remaining === 1 ? 'el otro toro' : `los otros ${remaining} toros`} de la orden.`;
	}

	const last = `Es el último toro de ${orderCode}.`;

	if (!juntada) return last;

	const sires = juntada.sides
		.filter((side) => side.other_bulls.length > 0)
		.map((side) => `${side.other_bulls.map((b) => b.tag).join(', ')} de ${side.code}`)
		.join(' y ');

	if (juntada.requires_choice && sires) {
		const paddock = juntada.paddock?.name ?? 'el potrero';
		return `${last} El servicio sigue: sus vacas quedan en ${paddock} con ${sires}, que cuentan como padres posibles.`;
	}

	return `${last} Después de sacarlo, agregue otro o termine el servicio.`;
}
