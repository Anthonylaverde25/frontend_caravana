/**
 * Runs hooks and components as plain functions, with their state kept between renders, for the
 * characterization tests: Vitest runs here without a browser. A test mocks `react` and
 * `@tanstack/react-query` with what this file exports.
 */
type Slot = { value: unknown };

let slots: Slot[] = [];
let cursor = 0;
let effects: (() => void)[] = [];

const slotOf = (initial: () => unknown): Slot => {
	slots[cursor] ??= { value: initial() };
	cursor += 1;

	return slots[cursor - 1];
};

const useState = (initial: unknown) => {
	const slot = slotOf(() => (typeof initial === 'function' ? (initial as () => unknown)() : initial));

	return [
		slot.value,
		(next: unknown) => {
			slot.value = typeof next === 'function' ? (next as (previous: unknown) => unknown)(slot.value) : next;
		}
	] as const;
};

const useEffect = (effect: () => void, deps?: unknown[]) => {
	const slot = slotOf(() => null);
	const previous = slot.value as unknown[] | null;

	if (previous && deps && deps.every((dep, i) => Object.is(dep, previous[i]))) return;

	slot.value = deps ?? null;
	effects.push(effect);
};

/** To spread over the real `react` module. */
export const reactHooks = {
	useState,
	useEffect,
	useMemo: (fn: () => unknown) => fn(),
	useCallback: (fn: unknown) => fn,
	useRef: (initial: unknown) => slotOf(() => ({ current: initial })).value
};

interface MutationOptions {
	mutationFn: (variables: unknown) => Promise<unknown>;
	onSuccess?: (data: unknown, variables: unknown) => unknown;
	onError?: (error: unknown, variables: unknown) => unknown;
}

/** To mock `@tanstack/react-query`: a mutation with its error, and the callbacks of each call. */
export const queryHooks = (invalidateQueries: (filter: unknown) => void) => ({
	useQueryClient: () => ({ invalidateQueries }),
	useMutation: (options: MutationOptions) => {
		const [state, setState] = useState({ error: null, isPending: false });
		const run = async (variables: unknown, call?: Omit<MutationOptions, 'mutationFn'>) => {
			setState({ error: null, isPending: true });

			let data: unknown;
			try {
				data = await options.mutationFn(variables);
			} catch (error) {
				setState({ error, isPending: false });
				await options.onError?.(error, variables);
				call?.onError?.(error, variables);
				return;
			}
			setState({ error: null, isPending: false });
			await options.onSuccess?.(data, variables);
			call?.onSuccess?.(data, variables);
		};

		return {
			...(state as { error: unknown; isPending: boolean }),
			mutate: (variables: unknown, call?: Omit<MutationOptions, 'mutationFn'>) => {
				void run(variables, call);
			},
			reset: () => setState({ error: null, isPending: false })
		};
	}
});

/** One render: the effects whose dependencies changed run after it. */
export const render = <T>(component: () => T): T => {
	cursor = 0;
	effects = [];

	const output = component();
	effects.forEach((effect) => effect());

	return output;
};

/** Forgets the state, as a new mount. */
export const unmount = () => {
	slots = [];
};

/** Lets every request and callback already started finish. */
export const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
