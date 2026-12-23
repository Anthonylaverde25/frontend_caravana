/** Every key carries the company. Moving a batch changes the batch list and the occupancy. */
export const paddockKeys = {
	all: (companyId: number | null) => ['paddocks', companyId] as const,
	list: (companyId: number | null, onlyActive: boolean) => ['paddocks', companyId, 'list', onlyActive] as const,
	occupancy: (companyId: number | null) => ['paddocks', companyId, 'occupancy'] as const,
	boundaries: (companyId: number | null) => ['paddocks', companyId, 'boundaries'] as const,
	batchHistory: (companyId: number | null, batchId: number) => ['paddocks', companyId, 'batch-history', batchId] as const,
	paddockHistory: (companyId: number | null, paddockId: number) => ['paddocks', companyId, 'paddock-history', paddockId] as const,
	covers: (companyId: number | null, paddockId: number) => ['paddocks', companyId, 'covers', paddockId] as const,
	waterloggings: (companyId: number | null, paddockId: number) => ['paddocks', companyId, 'waterloggings', paddockId] as const,
	waterTable: (companyId: number | null, paddockId: number) => ['paddocks', companyId, 'water-table', paddockId] as const,
	waterTableSalinity: (companyId: number | null, paddockId: number) => ['paddocks', companyId, 'water-table-salinity', paddockId] as const
};
