import type { PricingMode } from '@/core/exit-orders/domain/entities/ExitLoad';

export type {
	CategoryBalance,
	ExitPricing,
	PricedLine,
	PricingMode,
	WeightSource
} from '@/core/exit-orders/domain/entities/ExitLoad';

export const PRICING_LABELS: Record<PricingMode, string> = {
	PER_KG: 'Por kg',
	PER_CATEGORY: 'Por kg según categoría',
	PER_HEAD: 'Por cabeza',
	TOTAL: 'Monto total',
	NONE: 'Sin precio todavía'
};
