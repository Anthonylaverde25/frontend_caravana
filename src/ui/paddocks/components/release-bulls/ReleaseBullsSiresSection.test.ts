/* «Marcar visibles» of «Soltar toros»: who left his last service for health is never marked in bulk. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ retired: new Set<number>() }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@mui/material', () => ({
	Button: 'Button',
	Checkbox: 'Checkbox',
	InputAdornment: 'InputAdornment',
	Paper: 'Paper',
	Stack: 'Stack',
	TableBody: 'TableBody',
	TableCell: 'TableCell',
	TableHead: 'TableHead',
	TableRow: 'TableRow',
	TextField: 'TextField',
	Typography: 'Typography'
}));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/core/caravans/domain/rules/resolveSireAdmission', () => ({
	partitionFitSires: (males: unknown[]) => ({ fit: males, unfitCount: 0 })
}));
vi.mock('@/features/gestation/hooks/usePreServiceBulls', () => ({ usePreServiceBulls: () => ({ data: [] }) }));
vi.mock('@/features/gestation/hooks/useServiceOrderIssuance', () => ({ useBusyBulls: () => ({ data: new Map() }) }));
vi.mock('@/components/sheet-grid/SheetGrid', () => ({ default: 'SheetGrid' }));
vi.mock('@/components/sheet-grid/SheetGridEmptyRow', () => ({ default: 'EmptyRow' }));
vi.mock('@/components/sheet-grid/useGridCellStyles', () => ({ useGridCellStyles: () => ({ headSx: {} }) }));
vi.mock('@/ui/gestation/components/service-orders/UnfitSiresNote', () => ({ default: 'UnfitSiresNote' }));
vi.mock('@/ui/weaning-orders/components/form/formStyles', () => ({ sectionTitleSx: {} }));
vi.mock('./ReleaseBullsSireRow', () => ({ default: 'SireRow' }));
vi.mock('@/ui/gestation/components/service-orders/health-retirement/useHealthRetirementGate', () => ({
	useHealthRetirementGate: () => ({
		retiredFor: (id: number) => (h.retired.has(id) ? { caravan_id: id } : undefined),
		guard: vi.fn(),
		dialog: null
	})
}));

import { render, unmount } from '@/utils/testing/hookHarness';
import ReleaseBullsSiresSection from './ReleaseBullsSiresSection';

interface Node {
	type: unknown;
	props: Record<string, unknown> & { children?: unknown };
}

const nodes = (node: unknown): Node[] => {
	if (Array.isArray(node)) return node.flatMap(nodes);

	if (!node || typeof node !== 'object') return [];

	return [node as Node, ...nodes((node as Node).props?.children)];
};

const SOUND = 3;
const OTHER = 5;
const LAME = 4;
let selected: number[] = [];

const draw = (ids: number[]) =>
	nodes(
		render(() =>
			(ReleaseBullsSiresSection as (props: object) => unknown)({
				availableMales: ids.map((id) => ({ id, identification: `TR-00${id}` })),
				selectedMaleIds: selected,
				setSelectedMaleIds: (next: (prev: number[]) => number[]) => {
					selected = next(selected);
				},
				maleSearch: '',
				setMaleSearch: vi.fn()
			})
		)
	);
const bulkButton = (ids: number[]) => draw(ids).find((n) => n.type === 'Button')!;
const clickBulk = (ids: number[]) => (bulkButton(ids).props.onClick as () => void)();

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	selected = [];
	h.retired = new Set([LAME]);
});

it('marks the visible bulls without the one that left for health', () => {
	clickBulk([SOUND, LAME, OTHER]);

	expect(selected).toEqual([SOUND, OTHER]);
});

it('keeps him when he was accepted one by one', () => {
	selected = [LAME];
	clickBulk([SOUND, LAME, OTHER]);

	expect(selected).toEqual([LAME, SOUND, OTHER]);
});

it('takes every visible one out again, him included', () => {
	selected = [SOUND, LAME, OTHER, 9];

	expect(bulkButton([SOUND, LAME, OTHER]).props.children).toBe('Quitar visibles');

	clickBulk([SOUND, LAME, OTHER]);

	expect(selected).toEqual([9]);
});
