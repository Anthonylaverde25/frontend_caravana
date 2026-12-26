/* Characterization of what the start dialog says is missing: the shared checks and its own, in order. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.mock('react', async (original) => ({
	...(await original<object>()),
	...(await import('@/utils/testing/hookHarness')).reactHooks
}));
vi.mock('react-router', () => ({ useNavigate: () => vi.fn(), useLocation: () => ({ pathname: '/', state: null }) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeEmployeeId: null }) }));
vi.mock('@/features/batches/hooks/useBatches', () => ({ useBatches: () => ({ data: [] }) }));
vi.mock('@/features/gestation/hooks/useBirthHistory', () => ({ useBirthHistory: () => ({ data: [] }) }));
vi.mock('./useCalfMeasures', () => ({
	useCalfMeasures: () => ({ reset: vi.fn(), invalidIds: () => [], valueOf: () => ({}) })
}));
vi.mock('./useCalfCategories', () => ({ useCalfCategories: () => ({ reset: vi.fn() }) }));
vi.mock('./useCalfDestinationFit', () => ({ useCalfDestinationFit: () => ({}) }));
vi.mock('./useWeaningDestinationRules', () => ({ useWeaningDestinationRules: () => ({}) }));

import { render, unmount } from '@/utils/testing/hookHarness';
import type { WeaningOrderStart } from '../../hooks/useWeaningOrderForm';
import { useWeaningStartForm } from './useWeaningStartForm';

const problemsOf = (mode: 'order' | 'register', weaningDate: string) => {
	const initial = { calfIds: [], header: { weaningDate, weaningType: '' } } as unknown as WeaningOrderStart;
	const draw = () => render(() => useWeaningStartForm(true, mode, initial));
	draw();

	return draw().problems;
};

beforeEach(() => {
	unmount();
	vi.useFakeTimers({ now: new Date('2026-12-26T12:00:00Z'), toFake: ['Date'] });
});
afterEach(() => vi.useRealTimers());

const NO_CALVES = 'Elegí al menos una cría.';
const NO_BATCH = 'Elegí adónde van las crías: un lote o «Quedan en su lote».';

it('asks for the calves, the batch and the date, in that order', () => {
	expect(problemsOf('order', '')).toEqual([NO_CALVES, NO_BATCH, 'Indicá la fecha del destete.']);
});

it('takes a future date only for an order', () => {
	expect(problemsOf('order', '2026-12-27')).toEqual([NO_CALVES, NO_BATCH]);
	expect(problemsOf('register', '2026-12-27')).toEqual([
		NO_CALVES,
		NO_BATCH,
		'La fecha de un destete registrado no puede ser futura.'
	]);
});
