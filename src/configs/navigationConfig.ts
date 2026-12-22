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
 * Accordion navigation configuration for GANADERO v1.
 * Keeps top-level daily screens immediately visible and collapses the 3 domain modules
 * by default so the sidebar stays compact until opened or deep-linked.
 */
const navigationConfig: FuseNavItemType[] = [
	// ─── Home ────────────────────────────────────────────────────────────────
	{
		// Home lands on XIMON; Dashboard, Tasks and Paddocks live one click away in HomeViewSwitcher
		// (and Tasks is also always reachable from the global toolbar quick drawer).
		id: 'home',
		title: 'Inicio',
		type: 'item',
		icon: 'heroicons-outline:home',
		url: '/ximon'
	},
	{
		id: 'nav-divider-modules',
		type: 'divider'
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
				title: 'Hacienda Propia',
				type: 'item',
				icon: 'heroicons-outline:rectangle-stack',
				url: '/herd',
				end: true,
				permission: Permission.HERD_BATCHES_VIEW
			},
			{
				// Design B2 under evaluation: paddocks with their batches beside a detail sheet.
				id: 'herd.own-b2',
				title: 'Hacienda Propia (B2)',
				type: 'item',
				icon: 'heroicons-outline:map',
				url: '/herd-b2',
				end: true,
				permission: Permission.HERD_BATCHES_VIEW
			},
			{
				// Table design under evaluation: every paddock as a row, each with its own page.
				id: 'herd.paddocks-2',
				title: 'Potreros (tabla)',
				type: 'item',
				icon: 'heroicons-outline:table-cells',
				url: '/paddocks-2',
				permission: Permission.HERD_BATCHES_VIEW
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
				title: 'Lotes Administrativos',
				type: 'item',
				icon: 'heroicons-outline:archive-box',
				url: '/internal-batches',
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
				title: 'Servicios y Tacto',
				type: 'item',
				icon: 'heroicons-outline:calendar-days',
				url: '/gestation/services',
				permission: [Permission.BREEDING_SERVICES_VIEW, Permission.BREEDING_DIAGNOSIS_VIEW]
			},
			{
				id: 'breeding.monitoring',
				title: 'Preñez y Monitoreo',
				type: 'item',
				icon: 'heroicons-outline:eye',
				url: '/gestation/list',
				permission: [Permission.BREEDING_DIAGNOSIS_VIEW, Permission.BREEDING_BIRTHS_VIEW]
			},
			{
				id: 'breeding.birth-orders',
				title: 'Órdenes de Parición',
				type: 'item',
				icon: 'heroicons-outline:clipboard-document-list',
				url: '/birth-orders',
				permission: Permission.BREEDING_BIRTHS_VIEW
			},
			{
				id: 'breeding.calves',
				title: 'Crías y Destete',
				type: 'item',
				icon: 'heroicons-outline:star',
				url: '/gestation/births',
				permission: [Permission.BREEDING_BIRTHS_VIEW, Permission.BREEDING_WEANING_VIEW]
			},
			{
				id: 'health.hub',
				title: 'Sanidad y Veterinaria',
				type: 'item',
				icon: 'heroicons-outline:shield-check',
				url: '/health',
				permission: HEALTH_ANY_VIEW
			},
			{
				id: 'breeding.pedigree',
				title: 'Árbol Genealógico',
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
				title: 'Clientes y Proveedores',
				type: 'item',
				icon: 'heroicons-outline:user-group',
				url: '/partners',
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
				title: 'Artículos y Servicios',
				type: 'item',
				icon: 'heroicons-outline:cube',
				url: '/items',
				end: true
			},
			{
				id: 'supplies.item-documents',
				title: 'Movimientos de Stock',
				type: 'item',
				icon: 'heroicons-outline:arrows-up-down',
				url: '/item-documents'
			}
			// Warehouses, units and item categories live in Settings (/settings, "Insumos").
		]
	}
];

export default navigationConfig;
