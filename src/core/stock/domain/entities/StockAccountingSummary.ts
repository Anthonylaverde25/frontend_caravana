export interface StockAccountingFilters {
	from: string;
	to: string;
	warehouseId?: number;
}

export interface StockAccountingBucket {
	key: string;
	label: string;
	account: string;
	documentarySupport: string;
	attention: boolean;
	hasUnvalued: boolean;
	documentsCount: number;
	amount: string;
}

export interface StockAccountingItemRow {
	itemId: number;
	code: string;
	name: string;
	unitSymbol: string | null;
	category: string;
	openingQuantity: string;
	openingValue: string;
	entriesQuantity: string;
	entriesValue: string;
	exitsQuantity: string;
	exitsValue: string;
	adjustmentsValue: string;
	closingQuantity: string;
	closingValue: string;
	unvaluedQuantity: string;
	isNegative: boolean;
	lastPurchaseUnitCost: string | null;
	lastPurchaseDate: string | null;
	lastPurchaseInBimestre: boolean;
}

export interface CategoryConsumptionRow {
	categoryId: number | null;
	categoryName: string;
	productiveCost: string;
	generalCost: string;
	totalCost: string;
	documentsCount: number;
}

export interface UnvaluedLotHealthItem {
	documentId: number;
	documentNumber: number;
	occurredAt: string;
	itemId: number;
	itemName: string;
	unitSymbol: string | null;
	warehouseCode: string;
	remainingQuantity: string;
	consumedQuantity: string;
}

export interface NegativeBalanceHealthItem {
	itemId: number;
	itemName: string;
	unitSymbol: string | null;
	warehouseId: number;
	warehouseCode: string;
	warehouseName: string;
	quantity: string;
}

export interface ZeroCostExitHealthItem {
	documentId: number;
	documentNumber: number;
	documentTypeLabel: string;
	occurredAt: string;
	itemName: string;
	quantity: string;
	unitSymbol: string | null;
	warehouseCode: string;
}

export interface UnabsorbedCostHealthItem {
	documentId: number;
	documentNumber: number;
	type: string;
	occurredAt: string;
	itemName: string;
	warehouseCode: string;
	amount: string;
}

export interface StockAccountingSummary {
	period: {
		from: string;
		to: string;
		scope: 'COMPANY' | 'WAREHOUSE';
		warehouse: { id: number; code: string; name: string } | null;
		valuationBasis: string;
	};
	reconciliation: {
		openingValue: string;
		totalEntries: string;
		totalExits: string;
		totalAdjustments: string;
		closingValue: string;
		materializedValue: string | null;
		materializedDiff: string | null;
		entries: StockAccountingBucket[];
		exits: StockAccountingBucket[];
		adjustments: StockAccountingBucket[];
	};
	health: {
		unvaluedLots: {
			documentsCount: number;
			lotsCount: number;
			items: UnvaluedLotHealthItem[];
		};
		negativeBalances: {
			count: number;
			items: NegativeBalanceHealthItem[];
		};
		zeroCostExits: {
			count: number;
			items: ZeroCostExitHealthItem[];
		};
		unabsorbedCosts: {
			linesCount: number;
			priceCreditAmount: string;
			valuationAmount: string;
			netAmount: string;
			items: UnabsorbedCostHealthItem[];
		};
	};
	consumptionsByCategory: CategoryConsumptionRow[];
	items: StockAccountingItemRow[];
	annexes: {
		transfers: {
			documentId: number;
			documentNumber: number;
			occurredAt: string;
			route: string;
			amount: string;
			direction: number;
		}[];
		reversals: {
			documentId: number;
			documentNumber: number;
			occurredAt: string;
			reversesDocumentId: number;
			reversesNumber: number;
			reversesTypeLabel: string;
			warehouseCode: string;
			amount: string;
		}[];
	};
}
