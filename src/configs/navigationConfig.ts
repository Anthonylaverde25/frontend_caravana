import i18n from '@i18n';
import { FuseNavItemType } from '@fuse/core/FuseNavigation/types/FuseNavItemType';
import ar from './navigation-i18n/ar';
import en from './navigation-i18n/en';
import tr from './navigation-i18n/tr';
import { HEALTH_ANY_VIEW, Permission } from '@/core/access/permissions';

i18n.addResourceBundle('en', 'navigation', en);
i18n.addResourceBundle('tr', 'navigation', tr);
i18n.addResourceBundle('ar', 'navigation', ar);

/**
 * The modules of the app and their screens. The frame (layout4) draws one icon per module and the
 * screens in the menu above the sheet; the phone drawer and ⌘K read the same list.
 */
const navigationConfig: FuseNavItemType[] = [
	// ─── INICIO ──────────────────────────────────────────────────────────────
	{
		id: 'home',
		title: 'Inicio',
		type: 'collapse',
		icon: 'heroicons-outline:home',
		children: [
			{
				id: 'home.ximon',
				title: 'XIMON',
				type: 'item',
				icon: 'lucide:sparkles',
				url: '/ximon',
				end: true,
				matches: ['/assistant', '/upload-document', '/livestock/upload', '/work-templates/scan'],
				keywords: 'asistente ia preguntar planilla'
			},
			{
				id: 'home.dashboard',
				title: 'Dashboard',
				type: 'item',
				icon: 'heroicons-outline:squares-2x2',
				url: '/dashboard',
				keywords: 'tablero indicadores kpi',
				sections: [
					{ title: 'General', url: '/dashboard?board=sys_general' },
					{ title: 'Reproductivo', url: '/dashboard?board=sys_reproductive' },
					{ title: 'Resumen contable', url: '/dashboard?board=sys_accounting' }
				]
			},
			{
				id: 'home.tasks',
				title: 'Tareas',
				type: 'item',
				icon: 'heroicons-outline:check-circle',
				url: '/tasks',
				keywords: 'pendientes urgentes'
			},
			{
				id: 'home.ximon-history',
				title: 'Historial de XIMON',
				type: 'item',
				icon: 'heroicons-outline:clock',
				url: '/ximon/historial',
				keywords: 'conversaciones guardadas'
			}
		]
	},

	// ─── HACIENDA ────────────────────────────────────────────────────────────
	{
		id: 'herd-management',
		title: 'Hacienda',
		type: 'collapse',
		icon: 'heroicons-outline:building-storefront',
		children: [
			{
				// Own batches, production stages and movement traceability in one consolidated view.
				id: 'herd.own',
				title: 'Hacienda propia',
				type: 'item',
				icon: 'heroicons-outline:rectangle-stack',
				url: '/herd',
				matches: ['/batches', '/activities', '/livestock'],
				sections: [
					{ title: 'Lotes y caravanas', url: '/herd' },
					{ title: 'Lotes vacíos', url: '/herd?tab=empty-batches' },
					{ title: 'Planilla de producción', url: '/herd?tab=production' },
					{ title: 'Historial de movimientos', url: '/herd?tab=movements' }
				],
				end: true,
				permission: Permission.HERD_BATCHES_VIEW
			},
			{
				// Design B2 under evaluation: paddocks with their batches beside a detail sheet.
				id: 'herd.own-b2',
				title: 'Hacienda propia (B2)',
				type: 'item',
				icon: 'heroicons-outline:map',
				url: '/herd-b2',
				end: true,
				permission: Permission.HERD_BATCHES_VIEW
			},
			{
				id: 'herd.paddocks',
				title: 'Potreros',
				type: 'item',
				icon: 'heroicons-outline:map',
				url: '/paddocks',
				matches: ['/paddocks-2'],
				permission: Permission.HERD_BATCHES_VIEW,
				keywords: 'lotes rotacion pasturas mapa'
			},
			{
				// The foreman's place of work: what the commercial side issued and the field carries out.
				id: 'herd.orders-to-execute',
				title: 'Órdenes a ejecutar',
				type: 'item',
				icon: 'heroicons-outline:play-circle',
				url: '/orders-to-execute',
				permission: Permission.HERD_ORDERS_VIEW
			},
			{
				id: 'herd.entry-orders',
				title: 'Ingresos',
				type: 'item',
				icon: 'heroicons-outline:arrow-down-tray',
				url: '/entry-orders',
				permission: [Permission.PURCHASES_VIEW, Permission.HERD_ORDERS_VIEW]
			},
			{
				id: 'herd.exit-orders',
				title: 'Egresos',
				type: 'item',
				icon: 'heroicons-outline:arrow-up-tray',
				url: '/exit-orders',
				permission: [Permission.SALES_VIEW, Permission.HERD_ORDERS_VIEW]
			},
			{
				id: 'herd.transfer-orders',
				title: 'Transferencias',
				type: 'item',
				icon: 'heroicons-outline:arrows-right-left',
				url: '/transfer-orders',
				permission: [Permission.HERD_TRANSFERS_VIEW, Permission.HERD_ORDERS_VIEW]
			},
			{
				// Internal and administrative system batches consolidated into a tabbed Hub.
				id: 'herd.internal-batches',
				title: 'Lotes administrativos',
				type: 'item',
				icon: 'heroicons-outline:archive-box',
				url: '/internal-batches',
				sections: [
					{ title: 'Consumo interno', url: '/internal-batches' },
					{ title: 'Muertes y bajas', url: '/internal-batches?tab=death' },
					{ title: 'Lote egresos', url: '/internal-batches?tab=exit' },
					{ title: 'Cuarentena', url: '/internal-batches?tab=quarantine' },
					{ title: 'Lote reserva', url: '/internal-batches?tab=reserve' },
					{ title: 'Asignar a lote propio', url: '/internal-batches?tab=assignment' }
				],
				permission: Permission.HERD_BATCHES_VIEW
			}
		]
	},

	// ─── CRÍA Y SANIDAD ──────────────────────────────────────────────────────
	{
		id: 'breeding-and-health',
		title: 'Cría y Sanidad',
		type: 'collapse',
		icon: 'heroicons-outline:heart',
		children: [
			{
				// Matches /gestation/services/conventional, /insemination, and /history.
				id: 'breeding.services',
				title: 'Servicios y tacto',
				type: 'item',
				icon: 'heroicons-outline:calendar-days',
				url: '/gestation/services',
				matches: ['/gestation/service-orders', '/gestation/tacto', '/gestation/service-batches'],
				sections: [
					{ title: 'Convencionales', url: '/gestation/services/conventional' },
					{ title: 'Inseminación', url: '/gestation/services/insemination' },
					{ title: 'Historial', url: '/gestation/services/history' }
				],
				permission: [Permission.BREEDING_SERVICES_VIEW, Permission.BREEDING_DIAGNOSIS_VIEW]
			},
			{
				id: 'breeding.monitoring',
				title: 'Preñez y monitoreo',
				type: 'item',
				icon: 'heroicons-outline:eye',
				url: '/gestation/list',
				matches: ['/gestation/batches'],
				permission: [Permission.BREEDING_DIAGNOSIS_VIEW, Permission.BREEDING_BIRTHS_VIEW]
			},
			{
				id: 'breeding.birth-orders',
				title: 'Órdenes de parición',
				type: 'item',
				icon: 'heroicons-outline:clipboard-document-list',
				url: '/birth-orders',
				permission: Permission.BREEDING_BIRTHS_VIEW
			},
			{
				id: 'breeding.calves',
				title: 'Crías y destete',
				type: 'item',
				icon: 'heroicons-outline:star',
				url: '/gestation/births',
				matches: ['/weaning-orders', '/gestation/weaning-batches', '/gestation/paternity'],
				sections: [
					{ title: 'Crías al pie', url: '/gestation/births' },
					{ title: 'Paternidad pendiente', url: '/gestation/births?tab=paternity' },
					{ title: 'Órdenes de destete', url: '/gestation/births?tab=orders' },
					{ title: 'Lotes de destete', url: '/gestation/births?tab=batches' },
					{ title: 'Desvíos', url: '/gestation/births?tab=deviations' },
					{ title: 'Por pesar', url: '/gestation/births?tab=weighings' }
				],
				permission: [Permission.BREEDING_BIRTHS_VIEW, Permission.BREEDING_WEANING_VIEW]
			},
			{
				id: 'health.hub',
				title: 'Sanidad y veterinaria',
				type: 'item',
				icon: 'heroicons-outline:shield-check',
				url: '/health',
				matches: ['/gestation/pre-service', '/gestation/diagnostic-protocols'],
				sections: [
					{ title: 'Pre-servicio y toros', url: '/health?tab=pre-service', permission: Permission.HEALTH_EVALUATIONS_VIEW },
					{ title: 'Protocolos diagnósticos', url: '/health?tab=protocols', permission: Permission.HEALTH_PROTOCOLS_VIEW },
					{ title: 'Portales veterinarios', url: '/health?tab=portal', permission: [Permission.HEALTH_PORTAL_VIEW, Permission.HEALTH_VETERINARIANS_VIEW] }
				],
				permission: HEALTH_ANY_VIEW
			},
			{
				id: 'breeding.pedigree',
				title: 'Árbol genealógico',
				type: 'item',
				icon: 'heroicons-outline:share',
				url: '/gestation/pedigree',
				permission: Permission.HERD_ANIMALS_VIEW
			}
		]
	},

	// ─── COMERCIAL E INSUMOS ─────────────────────────────────────────────────
	{
		id: 'commercial-and-supplies',
		title: 'Comercial e Insumos',
		type: 'collapse',
		icon: 'heroicons-outline:shopping-bag',
		children: [
			{
				id: 'supplies.partners',
				title: 'Clientes y proveedores',
				type: 'item',
				icon: 'heroicons-outline:user-group',
				url: '/partners',
				matches: ['/providers', '/suppliers'],
				permission: [
					Permission.SUPPLIERS_VIEW,
					Permission.CUSTOMERS_VIEW,
					Permission.PURCHASES_VIEW,
					Permission.SALES_VIEW
				]
			},
			{
				id: 'supplies.fiscal-documents',
				title: 'Comprobantes',
				type: 'item',
				icon: 'heroicons-outline:receipt-percent',
				url: '/fiscal-documents',
				permission: Permission.PURCHASES_VIEW
			},
			{
				id: 'supplies.items',
				title: 'Artículos y servicios',
				type: 'item',
				icon: 'heroicons-outline:cube',
				url: '/items',
				end: true
			},
			{
				id: 'supplies.item-documents',
				title: 'Movimientos de stock',
				type: 'item',
				icon: 'heroicons-outline:arrows-up-down',
				url: '/item-documents'
			}
			// Warehouses, units and item categories live in Settings (/settings, "Insumos").
		]
	}
];

export default navigationConfig;
