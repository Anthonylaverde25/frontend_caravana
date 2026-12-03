/**
 * The assistant tools that may write records (the ai-agent `action` tools). A reply that used one
 * may have changed what the open screen shows, so the screen reloads its data.
 * Keep in sync with the action tools of ai-agent (`app/assistant/tools/action/`).
 */
export const ASSISTANT_WRITE_TOOLS: ReadonlySet<string> = new Set([
	'crear_tarea',
	'editar_tarea',
	'registrar_peso_caravana',
	'registrar_consumo_lote',
	'registrar_tacto',
	'cerrar_orden_servicio',
	'registrar_partos',
	'caravanear_cria',
	'registrar_aborto',
	'registrar_destete',
	'destetar_orden',
	'retirar_toros',
	'cambiar_categoria_caravana',
	'registrar_muerte_caravana',
	'cargar_dte',
	'corregir_cabezas_dte',
	'recibir_cabezas_dte',
	'registrar_caravana_pendiente'
]);

export function usedWriteTool(toolsUsed: readonly string[]): boolean {
	return toolsUsed.some((tool) => ASSISTANT_WRITE_TOOLS.has(tool));
}
