import type { CleanupFn } from '../internal-types';

export function addAttribute(
	element: Element,
	{ attribute, value }: { attribute: string; value: string },
): CleanupFn {
	const previousValue = element.getAttribute(attribute);
	element.setAttribute(attribute, value);
	return () => {
		if (previousValue === null) {
			element.removeAttribute(attribute);
			return;
		}
		element.setAttribute(attribute, previousValue);
	};
}
