import { isShallowEqual } from './isShallowEqual';

type TData = Record<string, unknown>;

/**
 * Used to store a stable object per element, which returns a new object only if one of the values has changed
 */
export function stable<T extends TData>(
	isEqual: (a: T, b: T) => boolean = isShallowEqual,
): (element: Element, value: T) => T {
	const cache = new WeakMap<Element, T>();

	return (element: Element, value: T): T => {
		const previous = cache.get(element);
		if (previous && isEqual(previous, value)) {
			return previous;
		}
		cache.set(element, value);
		return value;
	};
}
