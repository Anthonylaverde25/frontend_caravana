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

const useMemo = (compute: () => unknown, deps: unknown[]) => {
	const slot = slotOf(() => null);
	const previous = slot.value as { deps: unknown[]; value: unknown } | null;

	if (!previous || deps.some((dep, i) => !Object.is(dep, previous.deps[i]))) slot.value = { deps, value: compute() };

	return (slot.value as { value: unknown }).value;
};

/** To spread over the real `react` module. */
export const reactHooks = {
	useState,
	useEffect,
	useLayoutEffect: useEffect,
	useMemo,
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
				throw error;
			}
			setState({ error: null, isPending: false });
			await options.onSuccess?.(data, variables);
			call?.onSuccess?.(data, variables);

			return data;
		};

		return {
			...(state as { error: unknown; isPending: boolean }),
			mutate: (variables: unknown, call?: Omit<MutationOptions, 'mutationFn'>) => {
				run(variables, call).catch(() => undefined);
			},
			mutateAsync: (variables: unknown) => run(variables),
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

/** One element of what a component returned, called as a function. */
export interface DrawnNode {
	type: unknown;
	props: Record<string, unknown> & { children?: unknown };
}

/** Every element of the tree, in order. A component inside it is not entered: it is one more node. */
export const nodesOf = (node: unknown): DrawnNode[] => {
	if (Array.isArray(node)) return node.flatMap(nodesOf);

	if (!node || typeof node !== 'object') return [];

	return [node as DrawnNode, ...nodesOf((node as DrawnNode).props?.children)];
};

const isElement = (node: unknown): node is DrawnNode =>
	Boolean(node) && typeof node === 'object' && 'props' in (node as object) && 'type' in (node as object);

/**
 * The tree with our own components entered, as if they were written in place: a screen reads the
 * same before and after it is split. What should stay closed is mocked with a string.
 */
export const entered = (node: unknown): unknown => {
	if (Array.isArray(node)) return node.map(entered);

	if (!isElement(node)) return node;

	if (typeof node.type === 'function') return entered((node.type as (props: object) => unknown)(node.props));

	return {
		type: node.type,
		props: Object.fromEntries(
			Object.entries(node.props).map(([name, value]) => [
				name,
				name === 'children' || isElement(value) ? entered(value) : value
			])
		)
	};
};

/** The text of a tree, its pieces joined. */
export const textOf = (node: unknown): string => {
	if (Array.isArray(node)) return node.map(textOf).join('');

	if (typeof node === 'string' || typeof node === 'number') return String(node);

	return isElement(node) ? textOf(node.props.children) : '';
};
