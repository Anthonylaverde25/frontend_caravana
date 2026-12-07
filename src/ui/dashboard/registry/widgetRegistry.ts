import { CatalogWidgetCategory, WidgetDefinition } from '../types/dashboard.types';
import {
	StockByBreedWidget,
	StockFemalesKpiWidget,
	StockMalesKpiWidget,
	StockTotalWidget
} from '../widgets/stock/StockKpiWidgets';
import { StockFemalesMatrixWidget } from '../widgets/stock/StockFemalesMatrixWidget';
import { StockMalesMatrixWidget } from '../widgets/stock/StockMalesMatrixWidget';
import { StockHerdCompositionWidget } from '../widgets/stock/StockHerdCompositionWidget';
import { LabWorklistWidget } from '../widgets/genetics/LiveWorklistWidgets';
import { DteStatusWidget } from '../widgets/dte/DteStatusWidget';
import { DteKpiWidget } from '../widgets/dte/DteKpiWidget';
import { OperationalPendingKpiWidget } from '../widgets/operations/OperationalPendingKpiWidget';
import { OperationalOrdersWidget } from '../widgets/operations/OperationalOrdersWidget';
import { CategoryWeightAreaPiecesWidget } from '../widgets/weights/CategoryWeightAreaPiecesWidget';
import { CriticalAlertsWidget } from '../components/alerts/CriticalAlertsAside';
import { XimonPinnedWidget } from '../widgets/ximon/XimonPinnedWidget';
import { XIMON_PINNED_WIDGET_ID } from '../widgets/ximon/pinnedBlockConfig';

export const WIDGET_CATEGORY_LABELS: Record<CatalogWidgetCategory, string> = {
	STOCK: 'Existencias',
	REPRODUCTIVE: 'Reproductivo',
	WEIGHTS: 'Pesos y recría',
	HEALTH: 'Sanidad y laboratorio',
	GENETICS_OPERATIONS: 'Operaciones y DTe'
};

const KPI_SIZES = { sizes: ['S' as const], defaultSize: 'S' as const };
const WIDE_SIZES = {
	sizes: ['M' as const, 'L' as const],
	defaultSize: 'L' as const,
	sizeHint: 'Ocupa de 2 a 4 columnas.'
};
const TABLE_SIZES = {
	sizes: ['L' as const],
	defaultSize: 'L' as const,
	sizeHint: 'Las tablas ocupan el ancho completo.'
};

/**
 * Verified LIVE Widget Definitions.
 * Only widgets backed by real API endpoints (Laravel REST API) are registered here.
 */
export const WIDGET_DEFINITIONS: WidgetDefinition[] = [
	// ── Existencias (Live API · /caravans) ────────────────
	{
		id: 'stock-total',
		name: 'Existencias del rodeo',
		description: 'Cabezas activas, ratio de sexo y asignación a lotes.',
		category: 'STOCK',
		...KPI_SIZES,
		source: 'API · /caravans',
		dataStatus: 'LIVE',
		component: StockTotalWidget
	},
	{
		id: 'stock-females-kpi',
		name: 'Vientres productivos',
		description: 'Vacas adultas y vientres de reposición con proporción del rodeo.',
		category: 'STOCK',
		...KPI_SIZES,
		source: 'API · /caravans · caravans.sex = H',
		dataStatus: 'LIVE',
		component: StockFemalesKpiWidget
	},
	{
		id: 'stock-males-kpi',
		name: 'Invernada y toros',
		description: 'Machos de recría/invernada y torada reproductora.',
		category: 'STOCK',
		...KPI_SIZES,
		source: 'API · /caravans · caravans.sex = M',
		dataStatus: 'LIVE',
		component: StockMalesKpiWidget
	},
	{
		id: 'stock-by-breed',
		name: 'Composición por raza',
		description: 'Cabezas por raza sobre el total del rodeo.',
		category: 'STOCK',
		...KPI_SIZES,
		source: 'API · /caravans',
		dataStatus: 'LIVE',
		component: StockByBreedWidget
	},
	{
		id: 'stock-herd-composition',
		name: 'Composición del Rodeo',
		description: 'Hembras y machos por categoría en un único gráfico comparativo, flujo Sankey y tabla de detalle.',
		category: 'STOCK',
		sizes: ['M' as const, 'L' as const],
		defaultSize: 'L' as const,
		minCols: 2,
		maxCols: 4,
		source: 'API · /caravans · sex & category',
		dataStatus: 'LIVE',
		component: StockHerdCompositionWidget
	},
	{
		id: 'stock-females-matrix',
		name: 'Existencias · Hembras',
		description: 'Vacas, vaquillonas y terneras con barras de volumen y porcentaje sobre vientres.',
		category: 'STOCK',
		sizes: ['M' as const, 'L' as const],
		defaultSize: 'M' as const,
		minCols: 1,
		maxCols: 4,
		source: 'API · /caravans · caravans.sex = H',
		dataStatus: 'LIVE',
		component: StockFemalesMatrixWidget
	},
	{
		id: 'stock-males-matrix',
		name: 'Existencias · Machos',
		description: 'Novillos, novillitos, terneros y toros con barras de volumen y porcentaje sobre machos.',
		category: 'STOCK',
		sizes: ['M' as const, 'L' as const],
		defaultSize: 'M' as const,
		minCols: 1,
		maxCols: 4,
		source: 'API · /caravans · caravans.sex = M',
		dataStatus: 'LIVE',
		component: StockMalesMatrixWidget
	},

	// ── Operaciones & DTe (Live API · /entry-orders & /dashboard/operational-kpis) ──────
	{
		id: 'ops-critical-alerts',
		name: 'Centro de Atención y Novedades',
		description: 'Novedades y alertas operativas de manga, laboratorio, guías DTe y lotes.',
		category: 'GENETICS_OPERATIONS',
		sizes: ['M' as const, 'L' as const],
		defaultSize: 'L' as const,
		minCols: 1,
		maxCols: 4,
		source: 'API · /entry-orders, /diagnostic-protocols, /caravans',
		dataStatus: 'LIVE',
		component: CriticalAlertsWidget
	},
	{
		id: 'ops-pending-orders-kpi',
		name: 'Órdenes operativas',
		description: 'Tareas de campo y manga pendientes (entradas, traslados, destetes y partos).',
		category: 'GENETICS_OPERATIONS',
		...KPI_SIZES,
		source: 'API · /dashboard/operational-kpis',
		dataStatus: 'LIVE',
		component: OperationalPendingKpiWidget
	},
	{
		id: 'ops-orders-worklist',
		name: 'Bandeja de órdenes operativas',
		description: 'Control de tareas operativas pendientes con filtros por tipo y acceso a ejecución.',
		category: 'GENETICS_OPERATIONS',
		...TABLE_SIZES,
		source: 'API · /dashboard/operational-kpis',
		dataStatus: 'LIVE',
		component: OperationalOrdersWidget
	},
	{
		id: 'ops-dte-kpi',
		name: 'Hacienda en tránsito (DTe)',
		description: 'Cabezas y documentos oficiales en viaje hacia el establecimiento.',
		category: 'GENETICS_OPERATIONS',
		...KPI_SIZES,
		source: 'API · /entry-orders',
		dataStatus: 'LIVE',
		component: DteKpiWidget
	},
	{
		id: 'ops-dte-status',
		name: 'Control y Estado de DTe',
		description: 'Contabilización de DTe, cabezas en tránsito y conciliación de caravanas.',
		category: 'GENETICS_OPERATIONS',
		...WIDE_SIZES,
		source: 'API · /entry-orders',
		dataStatus: 'LIVE',
		component: DteStatusWidget
	},

	// ── Pesos y Recría (Live API · /caravans) ─────────────
	{
		id: 'weights-category-area-pieces',
		name: 'Kilogramos por Categoría (Area Pieces)',
		description: 'Curva de peso promedio y biomasa por categoría zootécnica segmentada por umbrales de peso con Apache ECharts.',
		category: 'WEIGHTS',
		sizes: ['M' as const, 'L' as const],
		defaultSize: 'L' as const,
		minCols: 2,
		maxCols: 4,
		source: 'API · /caravans · current_weight',
		dataStatus: 'LIVE',
		component: CategoryWeightAreaPiecesWidget
	},

	// ── Sanidad & Laboratorio (Live API · /diagnostic-protocols)
	{
		id: 'health-lab-worklist',
		name: 'Bandeja de laboratorio',
		description: 'Protocolos de extracción y diagnóstico veterinario pendientes de resultados.',
		category: 'HEALTH',
		...TABLE_SIZES,
		source: 'API · /diagnostic-protocols',
		dataStatus: 'LIVE',
		component: LabWorklistWidget
	}
];

/**
 * A chart, table or KPI set pinned from an answer of XIMON. It is a snapshot taken when it was pinned
 * (its date shows), so it is kept out of the library: it only arrives through "Fijar en el dashboard".
 */
const XIMON_PINNED_WIDGET: WidgetDefinition = {
	id: XIMON_PINNED_WIDGET_ID,
	name: 'Fijado desde XIMON',
	description: 'Gráfico, tabla o indicadores de una respuesta de XIMON, tal como estaban al fijarlos.',
	category: 'XIMON',
	sizes: ['M', 'L'],
	defaultSize: 'M',
	sizeHint: 'Ocupa de 2 a 4 columnas.',
	source: 'Respuesta de XIMON (copia al momento de fijarla)',
	dataStatus: 'LIVE',
	minCols: 2,
	component: XimonPinnedWidget
};

const BY_ID = new Map([...WIDGET_DEFINITIONS, XIMON_PINNED_WIDGET].map((w) => [w.id, w]));

export function getWidgetDefinition(id: string): WidgetDefinition | undefined {
	return BY_ID.get(id);
}
