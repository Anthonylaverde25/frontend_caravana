interface SharedAnimal {
	id?: number;
	identification: string;
	breed?: string | null;
}

/** What the message says of an order. */
interface SharedOrder {
	code: string;
	status?: string;
	service_type?: string;
	is_controlled_service?: boolean;
	female_sire_assignments?: { female_caravan_id: number; assigned_male_caravan_id: number }[];
	male_caravan_ids: number[];
	female_caravan_ids: number[];
	planned_start_date: string;
	observations?: string | null;
}

interface SharedPlace {
	batchName: string;
	farmName: string;
}

const STATUS_LABELS: Record<string, string> = {
	PLANNED: 'PLANIFICADA',
	DRAFT: 'BORRADOR',
	APPROVED: 'APROBADA',
	SUCCESS: 'COMPLETADA',
	REJECTED: 'RECHAZADA',
	CANCELLED: 'CANCELADA'
};

const statusLabel = (status = ''): string => STATUS_LABELS[status.toUpperCase()] ?? status;

const serviceLabel = ({ service_type, is_controlled_service }: SharedOrder): string => {
	if (!service_type || service_type === 'single') return 'Toro Único';

	if (service_type === 'rotation') return 'Rotativo Colectivo';

	return is_controlled_service ? 'Multi-Toro (Servicio Controlado)' : 'Multi-Toro (Colectivo)';
};

/** Which females go with each bull, in a controlled service of several. Blank in any other. */
const assignmentsText = (order: SharedOrder, byId: Map<number | undefined, SharedAnimal>): string => {
	if (order.service_type !== 'multi' || !order.is_controlled_service || !order.female_sire_assignments) return '';

	const byBull: Record<string, string[]> = {};
	order.female_sire_assignments.forEach(({ female_caravan_id, assigned_male_caravan_id }) => {
		const bull = byId.get(assigned_male_caravan_id);
		const cow = byId.get(female_caravan_id);

		if (bull && cow) (byBull[bull.identification] ??= []).push(cow.identification);
	});
	const lines = Object.entries(byBull).map(([bull, cows]) => `• *Toro ${bull}* → vientres: ${cows.join(', ')}`);

	return `🎯 *Distribución del Servicio Controlado:*\n${lines.join('\n')}\n\n`;
};

/** The order as a WhatsApp message for who does the work in the field, with the link to its sheet. */
export function serviceOrderShareText(
	order: SharedOrder,
	{ batchName, farmName }: SharedPlace,
	animals: SharedAnimal[],
	pdfUrl: string
): string {
	const byId = new Map(animals.map((animal) => [animal.id, animal]));
	const named = (ids: number[]) => ids.map((id) => byId.get(id)).filter((animal) => animal !== undefined);
	const bulls = named(order.male_caravan_ids).map((b) => `• *${b.identification}* (${b.breed || 'Sin Raza'})`);
	const females = named(order.female_caravan_ids).map((f) => `\`${f.identification}\``);

	return (
		`*ORDEN DE TRABAJO REPRODUCTIVO* 🐮📋\n\n` +
		`Hola! Te comparto las indicaciones para iniciar las tareas de servicio reproductivo en el campo.\n\n` +
		`🔹 *Detalles del Servicio:*\n` +
		`• *Código:* \`${order.code}\`\n` +
		`• *Lote de Trabajo:* ${batchName} ${farmName ? `(${farmName})` : ''}\n` +
		`• *Modalidad:* ${serviceLabel(order)}\n` +
		`• *Fecha Programada:* ${order.planned_start_date}\n` +
		`• *Estado:* ${statusLabel(order.status)}\n\n` +
		`🐂 *Reproductores (Toros) a Asignar:*\n` +
		`(Debes ingresar estos toros al lote de vientres)\n` +
		`${bulls.join('\n') || '• _Ninguno asignado_'}\n\n` +
		`🐄 *Vientres en Servicio:*\n` +
		`• Cantidad: *${order.female_caravan_ids.length} animales* (vacías/aptas)\n` +
		assignmentsText(order, byId) +
		`• Caravanas a Controlar: ${females.join(', ') || '_Ninguna asignada_'}\n\n` +
		`📄 *Planilla de Campo / PDF:*\n` +
		`Puedes descargar, revisar e imprimir la planilla oficial aquí:\n` +
		`🔗 ${pdfUrl}\n\n` +
		(order.observations ? `⚠️ *Observaciones:*\n_${order.observations}_\n\n` : '') +
		`_Por favor, confirma la recepción de esta orden y el inicio de las tareas en campo._`
	);
}
