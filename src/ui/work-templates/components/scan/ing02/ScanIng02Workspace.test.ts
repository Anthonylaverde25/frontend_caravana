/* A scanned ING-02 whose order is already on record says so, instead of loading it twice. */
import { beforeEach, expect, it, vi } from 'vitest';

interface Query {
	queryFn: () => Promise<unknown>;
	enabled: boolean;
}

const h = vi.hoisted(() => ({ get: vi.fn(), query: null as unknown, existing: null as object | null }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', () => ({
	useQuery: (query: unknown) => {
		h.query = query;

		return { data: h.existing };
	}
}));
vi.mock('react-router', () => ({ useNavigate: () => vi.fn() }));
vi.mock('@/utils/axios', () => ({ default: { get: h.get } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/features/partners/hooks/usePartners', () => ({ usePartners: () => ({ data: [] }) }));
vi.mock('@/features/partners/hooks/useFarms', () => ({ useFarms: () => ({ data: [] }) }));
vi.mock('@/features/categories/hooks/useAnimalCategories', () => ({ useAnimalCategories: () => ({ data: [] }) }));
vi.mock('@/features/breeds/hooks/useBreeds', () => ({ useBreeds: () => ({ data: [] }) }));
vi.mock('@/ui/batches/components/external/CreateExternalBatchDialog', () => ({ default: 'Dialog' }));
vi.mock('./ing02ScanToForm', () => ({
	ING02_CATEGORY_LINES: [],
	ing02ScanToForm: () => ({ values: {}, notes: [] })
}));

import { nodesOf, render, textOf, unmount } from '@/utils/testing/hookHarness';
import ScanIng02Workspace from './ScanIng02Workspace';

const alertsOf = (orden_ingreso: unknown) => {
	unmount();
	const reading = { context: { orden_ingreso }, rows: [] };

	return nodesOf(render(() => (ScanIng02Workspace as (p: object) => unknown)({ reading })))
		.filter((n) => n.props?.severity === 'error')
		.map((n) => textOf(n.props.children));
};

beforeEach(() => {
	vi.resetAllMocks();
	h.existing = null;
});

it('looks up the order its code names, and only when there is one', async () => {
	expect(alertsOf('')).toEqual([]);
	expect((h.query as Query).enabled).toBe(false);

	alertsOf({ value: 'EN/1' });
	const { enabled, queryFn } = h.query as Query;
	expect(enabled).toBe(true);
	h.get.mockResolvedValueOnce({ data: { id: 1 } }).mockRejectedValueOnce(new Error('404'));
	expect([await queryFn(), await queryFn()]).toEqual([{ id: 1 }, null]);
	expect(h.get.mock.calls[0]).toEqual(['/entry-orders/by-code/EN%2F1']);
});

it('says that the order is already loaded', () => {
	h.existing = { id: 1, code: 'EN-1', status_label: 'En Tránsito' };
	expect(alertsOf('EN-1')[0]).toContain('La hoja es de la orden EN-1, que ya está cargada (en tránsito)');
});
