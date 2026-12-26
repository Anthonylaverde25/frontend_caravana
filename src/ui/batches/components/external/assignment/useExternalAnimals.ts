import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useCompany } from '@/contexts/CompanyContext';
import {
	externalLots,
	lotsBySupplier,
	ownDestinationBatches,
	purchaseBatches,
	toggleGroup,
	toggleOne
} from '@/core/batches/domain/rules/externalAssignment';
import { ANY_SUPPLIER } from '@/core/partners/domain/entities/PartnerRole';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { usePartners } from '@/features/partners/hooks/usePartners';

/** The purchased animals waiting for an own batch: what is listed, how, and which are marked. */
export function useExternalAnimals() {
	const { activeCompanyId } = useCompany();
	const { data: suppliers = [], isLoading: isLoadingSuppliers } = usePartners(ANY_SUPPLIER);
	const { data: batches = [], isLoading: isLoadingBatches } = useBatches();
	const { data: caravans = [], isLoading: isLoadingCaravans } = useCaravans(activeCompanyId, 'external');

	// Coming from an entry order ("Asignar a lote propio") opens on its batch.
	const [searchParams] = useSearchParams();
	const [batchId, setBatchId] = useState<number | ''>(() => Number(searchParams.get('batchId')) || '');
	const [supplierId, setSupplierId] = useState<number | ''>('');
	const [search, setSearch] = useState('');
	const [viewMode, setViewMode] = useState<'flat' | 'hierarchy'>('flat');
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(15);
	// What a filter hides stays marked.
	const [selectedIds, setSelectedIds] = useState<number[]>([]);

	// A filter may leave the page out of bounds.
	useEffect(() => {
		setPage(0);
	}, [search, supplierId, batchId]);

	const ownBatches = useMemo(() => ownDestinationBatches(batches), [batches]);
	const externalBatches = useMemo(
		() => purchaseBatches(batches, supplierId === '' ? null : supplierId),
		[batches, supplierId]
	);
	const lots = useMemo(
		() => externalLots(externalBatches, caravans, { batchId: batchId === '' ? null : batchId, search }),
		[externalBatches, caravans, batchId, search]
	);
	const rows = useMemo(
		() => lots.flatMap(({ batch, caravans: of }) => of.map((caravan) => ({ caravan, batch }))),
		[lots]
	);
	const supplierGroups = useMemo(() => lotsBySupplier(lots), [lots]);
	const pageRows = useMemo(() => rows.slice(page * rowsPerPage, (page + 1) * rowsPerPage), [rows, page, rowsPerPage]);
	const allSelected = selectedIds.length === rows.length && rows.length > 0;

	return {
		isLoading: isLoadingSuppliers || isLoadingBatches || isLoadingCaravans,
		suppliers,
		ownBatches,
		externalBatches,
		supplierId,
		setSupplierId,
		batchId,
		setBatchId,
		search,
		setSearch,
		viewMode,
		switchView: () => setViewMode((current) => (current === 'flat' ? 'hierarchy' : 'flat')),
		rows,
		supplierGroups,
		pageRows,
		page,
		setPage,
		rowsPerPage,
		changeRowsPerPage: (size: number) => {
			setRowsPerPage(size);
			setPage(0);
		},
		selectedIds,
		allSelected,
		clearSelection: () => setSelectedIds([]),
		toggle: (id: number) => setSelectedIds((current) => toggleOne(current, id)),
		toggleMany: (ids: number[]) => setSelectedIds((current) => toggleGroup(current, ids)),
		toggleAll: () => setSelectedIds(allSelected ? [] : rows.map(({ caravan }) => caravan.id))
	};
}

export type ExternalAnimals = ReturnType<typeof useExternalAnimals>;
