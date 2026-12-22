export type SuggestedQueryCategory =
	| 'all'
	| 'rodeo'
	| 'pesaje'
	| 'reproduccion'
	| 'sanidad'
	| 'nutricion'
	| 'stock'
	| 'operaciones';

export type OutputVisualizationType = 'kpis' | 'table' | 'chart' | 'timeline' | 'map' | 'alert';

export interface CategoryConfig {
	id: SuggestedQueryCategory;
	label: string;
	shortLabel: string;
	icon: string;
	description: string;
	color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
}

export interface SuggestedQuery {
	id: string;
	prompt: string;
	category: Exclude<SuggestedQueryCategory, 'all'>;
	categoryLabel: string;
	description: string;
	outputType: OutputVisualizationType;
	outputLabel: string;
	highlightQuick?: boolean;
	highlightCanvas?: boolean;
	simulationPresetKey?: string;
}

export const SUGGESTED_CATEGORIES: CategoryConfig[] = [
	{
		id: 'all',
		label: 'Todas las áreas',
		shortLabel: 'Todas',
		icon: 'heroicons-outline:squares-2x2',
		description: 'Catálogo consolidado de consultas analíticas y operativas para XIMON.',
		color: 'default'
	},
	{
		id: 'rodeo',
		label: 'Rodeo y Existencias',
		shortLabel: 'Rodeo',
		icon: 'heroicons-outline:identification',
		description: 'Existencias por categoría, composición por potrero, mortandad y trazabilidad de caravanas.',
		color: 'success'
	},
	{
		id: 'pesaje',
		label: 'Pesajes y Rendimiento',
		shortLabel: 'Pesajes',
		icon: 'heroicons-outline:scale',
		description: 'Ganancia diaria de peso (GDP), curvas longitudinales, histogramas y dispersión de faena.',
		color: 'info'
	},
	{
		id: 'reproduccion',
		label: 'Reproducción y Servicios',
		shortLabel: 'Reproducción',
		icon: 'heroicons-outline:heart',
		description: 'Tactos rectales, porcentaje de preñez, distribución de parición, mermas e IATF.',
		color: 'secondary'
	},
	{
		id: 'sanidad',
		label: 'Sanidad y Retiro',
		shortLabel: 'Sanidad',
		icon: 'heroicons-outline:shield-check',
		description: 'Calendario de vacunación, períodos de retiro sanitario antes de faena y alertas clínicas.',
		color: 'error'
	},
	{
		id: 'nutricion',
		label: 'Nutrición y Consumos',
		shortLabel: 'Nutrición',
		icon: 'heroicons-outline:cake',
		description: 'Raciones, costo de alimentación por cabeza día ($/cab/día) y suplementación mineral.',
		color: 'warning'
	},
	{
		id: 'stock',
		label: 'Depósitos e Insumos',
		shortLabel: 'Insumos',
		icon: 'heroicons-outline:archive-box',
		description: 'Stock crítico, valuación monetaria de almacenes, pajuelas de semen y Kardex.',
		color: 'primary'
	},
	{
		id: 'operaciones',
		label: 'Órdenes y Operaciones',
		shortLabel: 'Órdenes',
		icon: 'heroicons-outline:clipboard-document-list',
		description: 'Órdenes de manga pendientes, guías DTE, destetes programados y discrepancias físicas.',
		color: 'default'
	}
];

export const SUGGESTED_QUERIES: SuggestedQuery[] = [
	// -------------------------------------------------------------------------
	// 1. Rodeo y Existencias
	// -------------------------------------------------------------------------
	{
		id: 'rodeo-existencias-categoria',
		prompt: '¿Cuántas cabezas tengo por categoría y sexo?',
		category: 'rodeo',
		categoryLabel: 'Rodeo y Existencias',
		description:
			'Consolidado general de existencias zootécnicas con proporciones de hembras/machos y tabla interactiva.',
		outputType: 'kpis',
		outputLabel: 'Métricas + Tabla',
		highlightQuick: true,
		highlightCanvas: true,
		simulationPresetKey: 'herd-stock'
	},
	{
		id: 'rodeo-distribucion-lote-potrero',
		prompt: 'Distribución de animales por lote y potrero en un gráfico',
		category: 'rodeo',
		categoryLabel: 'Rodeo y Existencias',
		description: 'Carga animal y recuento de cabezas ubicadas por potrero o lote productivo.',
		outputType: 'chart',
		outputLabel: 'Gráfico de barras',
		highlightCanvas: true
	},
	{
		id: 'rodeo-mapa-potreros',
		prompt: 'Mostrame en el mapa cómo están distribuidos mis potreros',
		category: 'rodeo',
		categoryLabel: 'Rodeo y Existencias',
		description: 'Cada potrero sobre la foto satelital, con sus días de ocupación, su descanso o su carga.',
		outputType: 'map',
		outputLabel: 'Mapa de potreros',
		highlightCanvas: true
	},
	{
		id: 'rodeo-mortandad-causas',
		prompt: '¿Cuál es la mortandad del rodeo y las causas registradas este año?',
		category: 'rodeo',
		categoryLabel: 'Rodeo y Existencias',
		description:
			'Tasa de mortandad porcentual y desagregación por causas (enfermedad, predadores, partos o accidentes).',
		outputType: 'table',
		outputLabel: 'Tabla con porcentajes'
	},
	{
		id: 'rodeo-resumen-altas-bajas',
		prompt: 'Resumen de altas y bajas del último trimestre',
		category: 'rodeo',
		categoryLabel: 'Rodeo y Existencias',
		description: 'Balance de entradas (compras, nacimientos) y salidas (ventas, traslados, muertes) en el período.',
		outputType: 'table',
		outputLabel: 'Tabla comparativa'
	},
	{
		id: 'rodeo-caravana-trazabilidad',
		prompt: 'Ficha completa y línea de tiempo de una caravana',
		category: 'rodeo',
		categoryLabel: 'Rodeo y Existencias',
		description:
			'Historial individual: origen genealógico, pesadas históricas, tratamientos sanitarios y movimientos de lote.',
		outputType: 'timeline',
		outputLabel: 'Línea de tiempo',
		simulationPresetKey: 'caravan-timeline'
	},
	{
		id: 'rodeo-vientres-recategorizacion',
		prompt: 'Vientres pendientes de recategorización zootécnica',
		category: 'rodeo',
		categoryLabel: 'Rodeo y Existencias',
		description:
			'Animales listos para pasar de categoría según edad y estado (ej. vaquillonas de 15 meses a servicio).',
		outputType: 'table',
		outputLabel: 'Tabla de control'
	},

	// -------------------------------------------------------------------------
	// 2. Pesajes y Rendimiento
	// -------------------------------------------------------------------------
	{
		id: 'pesaje-curva-gdp-lote',
		prompt: '¿Cómo viene el peso de un lote? Mostrame la curva',
		category: 'pesaje',
		categoryLabel: 'Pesajes y Rendimiento',
		description: 'Evolución longitudinal de peso medio y ganancia diaria de peso (GDP en kg/día) por lote.',
		outputType: 'chart',
		outputLabel: 'Curva temporal',
		highlightCanvas: true,
		simulationPresetKey: 'batch-curve'
	},
	{
		id: 'pesaje-histograma-hembras',
		prompt: 'Graficame la distribución de pesos de las hembras',
		category: 'pesaje',
		categoryLabel: 'Pesajes y Rendimiento',
		description:
			'Histograma por intervalos de peso para chequear cuántas hembras superan el peso mínimo de entore.',
		outputType: 'chart',
		outputLabel: 'Histograma',
		highlightCanvas: true,
		simulationPresetKey: 'weight-histogram'
	},
	{
		id: 'pesaje-peso-promedio-barras',
		prompt: 'Peso promedio por categoría en un gráfico de barras',
		category: 'pesaje',
		categoryLabel: 'Pesajes y Rendimiento',
		description: 'Comparativa visual del kilaje medio actual entre novillos, vaquillonas, terneros y toros.',
		outputType: 'chart',
		outputLabel: 'Gráfico de barras',
		highlightCanvas: true
	},
	{
		id: 'pesaje-colas-tropa-alertas',
		prompt: '¿Qué animales están por debajo del peso objetivo en recría?',
		category: 'pesaje',
		categoryLabel: 'Pesajes y Rendimiento',
		description: 'Identificación de colas de tropa que requieren aparte nutricional o suplementación correctiva.',
		outputType: 'alert',
		outputLabel: 'Lista con alertas'
	},
	{
		id: 'pesaje-comparativa-ingreso-actual',
		prompt: 'Comparativa de peso entre pesada de ingreso y última pesada por lote',
		category: 'pesaje',
		categoryLabel: 'Pesajes y Rendimiento',
		description:
			'Cálculo de kilos totales producidos y aumento porcentual acumulado desde la entrada al establecimiento.',
		outputType: 'table',
		outputLabel: 'Tabla + Métricas'
	},
	{
		id: 'pesaje-uniformidad-novillos-faena',
		prompt: 'Dispersión y uniformidad de pesos de novillos para faena',
		category: 'pesaje',
		categoryLabel: 'Pesajes y Rendimiento',
		description:
			'Análisis de desvío estándar y distribución de pesos para planificar tropas listas para frigorífico.',
		outputType: 'chart',
		outputLabel: 'Gráfico de dispersión'
	},

	// -------------------------------------------------------------------------
	// 3. Reproducción y Servicios
	// -------------------------------------------------------------------------
	{
		id: 'reproduccion-tasa-prenez-tacto',
		prompt: '¿Cuál es el porcentaje de preñez por lote en el último tacto rectal?',
		category: 'reproduccion',
		categoryLabel: 'Reproducción y Servicios',
		description: 'Tasa de preñez global y por rodeo diagnóstico, discriminando vientres preñados vs vacíos.',
		outputType: 'kpis',
		outputLabel: 'Métricas + Gráfico',
		highlightQuick: true
	},
	{
		id: 'reproduccion-distribucion-paricion',
		prompt: 'Distribución de preñez: cabeza, cuerpo y cola de parición',
		category: 'reproduccion',
		categoryLabel: 'Reproducción y Servicios',
		description:
			'Concentración temporal de los servicios: mayor cabeza de parición anticipa terneros más pesados al destete.',
		outputType: 'chart',
		outputLabel: 'Gráfico de torta'
	},
	{
		id: 'reproduccion-mermas-reproductivas',
		prompt: 'Mermas tacto-parto y tacto-destete de la última campaña',
		category: 'reproduccion',
		categoryLabel: 'Reproducción y Servicios',
		description:
			'Pérdidas reproductivas entre diagnóstico ecográfico/tacto y destete efectivo (abortos y mermas perinatales).',
		outputType: 'table',
		outputLabel: 'Tabla de mermas'
	},
	{
		id: 'reproduccion-estado-servicios-toros',
		prompt: 'Estado de los servicios: toradas activas y relación toro-vaca',
		category: 'reproduccion',
		categoryLabel: 'Reproducción y Servicios',
		description:
			'Porcentaje de toros asignados por rodeo de cría (habitual 2% a 4%) y período de entore programado.',
		outputType: 'table',
		outputLabel: 'Tabla operativa'
	},
	{
		id: 'reproduccion-inseminaciones-semen',
		prompt: 'Historial de inseminaciones (IATF): celos, toros usados y partidas de semen',
		category: 'reproduccion',
		categoryLabel: 'Reproducción y Servicios',
		description:
			'Trazabilidad de sincronizaciones a tiempo fijo, inseminador responsable y partidas de pajuelas aplicadas.',
		outputType: 'table',
		outputLabel: 'Tabla con detalle',
		simulationPresetKey: 'linked-inseminations'
	},
	{
		id: 'reproduccion-aptitud-toros',
		prompt: 'Evaluación de toros: aptitud reproductiva, raspaje y circunferencia escrotal',
		category: 'reproduccion',
		categoryLabel: 'Reproducción y Servicios',
		description:
			'Exámenes clínicos prepuciales (tricomoniasis / campylobacteriosis) y aptitud física de la torada.',
		outputType: 'table',
		outputLabel: 'Tabla sanitaria'
	},

	// -------------------------------------------------------------------------
	// 4. Sanidad y Retiro
	// -------------------------------------------------------------------------
	{
		id: 'sanidad-plan-vacunacion-vencimientos',
		prompt: 'Plan de vacunación: ¿qué tratamientos o aplicaciones vencen este mes?',
		category: 'sanidad',
		categoryLabel: 'Sanidad y Retiro',
		description:
			'Calendario preventivo oficial (Aftosa, Carbunclo, Brucelosis) y vacunaciones de complejo respiratorio/clostridial.',
		outputType: 'table',
		outputLabel: 'Tabla con alertas'
	},
	{
		id: 'sanidad-periodos-carencia-faena',
		prompt: 'Animales bajo período de retiro o carencia sanitaria para faena',
		category: 'sanidad',
		categoryLabel: 'Sanidad y Retiro',
		description:
			'Control de inocuidad: días de espera obligatorios de antibióticos y antiparasitarios antes del despacho.',
		outputType: 'alert',
		outputLabel: 'Alertas sanitarias'
	},
	{
		id: 'sanidad-tratamientos-lote-manga',
		prompt: 'Historial de tratamientos y medicamentos aplicados a un lote',
		category: 'sanidad',
		categoryLabel: 'Sanidad y Retiro',
		description:
			'Auditoría clínica de intervenciones de manga colectivas: principios activos, dosis aplicadas y operador.',
		outputType: 'timeline',
		outputLabel: 'Línea de tiempo + Tabla'
	},
	{
		id: 'sanidad-animales-enfermeria-aislamiento',
		prompt: 'Alertas sanitarias y animales actualmente en tratamiento o aislamiento',
		category: 'sanidad',
		categoryLabel: 'Sanidad y Retiro',
		description:
			'Seguimiento individual de bovinos en enfermería o potrero de cuarentena con diagnóstico presuntivo.',
		outputType: 'table',
		outputLabel: 'Tabla de enfermería'
	},

	// -------------------------------------------------------------------------
	// 5. Nutrición y Consumos
	// -------------------------------------------------------------------------
	{
		id: 'nutricion-balance-consumos-lote',
		prompt: '¿Cuál es el balance de lo consumido por el lote Terneros 2025?',
		category: 'nutricion',
		categoryLabel: 'Nutrición y Consumos',
		description:
			'Gasto acumulado, insumos aplicados y desglose de costo total vs costo por cabeza en raciones y sanidad.',
		outputType: 'kpis',
		outputLabel: 'Métricas + Tabla',
		highlightQuick: true,
		simulationPresetKey: 'batch-consumption-balance'
	},
	{
		id: 'nutricion-costo-cabeza-dia',
		prompt: 'Costo de alimentación por cabeza día ($/cab/día) en recría y feedlot',
		category: 'nutricion',
		categoryLabel: 'Nutrición y Consumos',
		description:
			'Eficiencia económica de conversión: cuánto cuesta cada día de engorde por animal según dieta suministrada.',
		outputType: 'chart',
		outputLabel: 'Métricas + Curva'
	},
	{
		id: 'nutricion-consumo-raciones-insumos',
		prompt: 'Consumo acumulado de insumos y raciones por lote',
		category: 'nutricion',
		categoryLabel: 'Nutrición y Consumos',
		description:
			'Volumen físico total (kg de maíz, núcleos minerales, rollos, silaje) entregado al comedero por tropa.',
		outputType: 'table',
		outputLabel: 'Tabla de insumos'
	},
	{
		id: 'nutricion-suplementacion-mineral',
		prompt: 'Consumo voluntario de suplementos minerales por potrero',
		category: 'nutricion',
		categoryLabel: 'Nutrición y Consumos',
		description:
			'Seguimiento de reposición de bateas de sales y bloques para prevenir carencias de fósforo o magnesio.',
		outputType: 'table',
		outputLabel: 'Tabla de potreros'
	},

	// -------------------------------------------------------------------------
	// 6. Depósitos e Insumos
	// -------------------------------------------------------------------------
	{
		id: 'stock-critico-reposicion',
		prompt: '¿Qué insumos y medicamentos están en stock crítico o agotados?',
		category: 'stock',
		categoryLabel: 'Depósitos e Insumos',
		description:
			'Detección temprana de artículos bajo el punto de reposición para evitar paradas en trabajos de manga.',
		outputType: 'alert',
		outputLabel: 'Tabla de alertas',
		highlightQuick: true,
		highlightCanvas: true,
		simulationPresetKey: 'linked-stock'
	},
	{
		id: 'stock-valuacion-depositos',
		prompt: 'Valuación monetaria total del inventario por depósito',
		category: 'stock',
		categoryLabel: 'Depósitos e Insumos',
		description: 'Capital inmovilizado en insumos, farmacia y silos, agrupado por almacén y categoría contable.',
		outputType: 'chart',
		outputLabel: 'Gráfico + Tabla',
		highlightQuick: true,
		highlightCanvas: true
	},
	{
		id: 'stock-pajuelas-semen-termos',
		prompt: 'Stock de pajuelas de semen en termos de nitrógeno por toro y raza',
		category: 'stock',
		categoryLabel: 'Depósitos e Insumos',
		description:
			'Inventario de dosis seminales disponibles, canastillas de almacenamiento y origen del centro genético.',
		outputType: 'table',
		outputLabel: 'Tabla de genética'
	},
	{
		id: 'stock-kardex-movimientos-recientes',
		prompt: 'Movimientos de stock recientes (Kardex: compras, consumos y transferencias)',
		category: 'stock',
		categoryLabel: 'Depósitos e Insumos',
		description: 'Auditoría de ingresos por factura, salidas a manga/lote y transferencias entre depósitos.',
		outputType: 'table',
		outputLabel: 'Kardex interactivo',
		simulationPresetKey: 'linked-kardex'
	},
	{
		id: 'stock-vencimientos-proximos',
		prompt: 'Vencimientos próximos de productos veterinarios en los siguientes 60 días',
		category: 'stock',
		categoryLabel: 'Depósitos e Insumos',
		description: 'Prevención de mermas y vencimiento de biológicos (vacunas con cadena de frío y antibióticos).',
		outputType: 'table',
		outputLabel: 'Tabla preventiva'
	},

	// -------------------------------------------------------------------------
	// 7. Órdenes y Operaciones
	// -------------------------------------------------------------------------
	{
		id: 'operaciones-ordenes-pendientes',
		prompt: '¿Qué órdenes de trabajo tengo pendientes de ejecución?',
		category: 'operaciones',
		categoryLabel: 'Órdenes y Operaciones',
		description:
			'Tareas de manga programadas (tacto, pesaje, destete, caravaneo, castración) pendientes de cierre.',
		outputType: 'table',
		outputLabel: 'Tabla de órdenes',
		highlightQuick: true,
		simulationPresetKey: 'linked-orders'
	},
	{
		id: 'operaciones-ordenes-salida-dte',
		prompt: 'Órdenes de salida y traslados de hacienda pendientes de guía DTE',
		category: 'operaciones',
		categoryLabel: 'Órdenes y Operaciones',
		description:
			'Control de camiones y validación de guías de tránsito oficial SENASA / DTE pendientes de registrar.',
		outputType: 'table',
		outputLabel: 'Tabla de traslados'
	},
	{
		id: 'operaciones-destetes-programados',
		prompt: 'Animales programados para destete en el próximo lote',
		category: 'operaciones',
		categoryLabel: 'Órdenes y Operaciones',
		description: 'Planificación de aparte madre-cría según peso de ternero y meses de lactancia de la vaca.',
		outputType: 'table',
		outputLabel: 'Tabla operativa'
	},
	{
		id: 'operaciones-discrepancias-conteo-manga',
		prompt: 'Discrepancias entre conteo físico en manga y stock registrado',
		category: 'operaciones',
		categoryLabel: 'Órdenes y Operaciones',
		description: 'Detección de diferencias entre lectura de caravanas en el cepo y el inventario del sistema.',
		outputType: 'kpis',
		outputLabel: 'Métricas + Tabla'
	}
];

export function getSuggestedQueriesByCategory(category: SuggestedQueryCategory): SuggestedQuery[] {
	if (category === 'all') return SUGGESTED_QUERIES;

	return SUGGESTED_QUERIES.filter((q) => q.category === category);
}

export function searchSuggestedQueries(term: string, category: SuggestedQueryCategory = 'all'): SuggestedQuery[] {
	const normalized = term.trim().toLowerCase();
	const base = getSuggestedQueriesByCategory(category);

	if (!normalized) return base;

	return base.filter(
		(q) =>
			q.prompt.toLowerCase().includes(normalized) ||
			q.description.toLowerCase().includes(normalized) ||
			q.categoryLabel.toLowerCase().includes(normalized) ||
			q.outputLabel.toLowerCase().includes(normalized)
	);
}
