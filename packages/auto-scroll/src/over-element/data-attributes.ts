import type { CleanupFn } from '@atlaskit/pragmatic-drag-and-drop/internal-types';
import { once } from '@atlaskit/pragmatic-drag-and-drop/utils/once';

export const dataAttribute = 'data-auto-scrollable';
export const selector: '[data-auto-scrollable="true"]' = `[${dataAttribute}="true"]`;

const usageCounts = new WeakMap<Element, number>();

export function addScrollableAttribute(element: Element): CleanupFn {
	const count = usageCounts.get(element) ?? 0;
	usageCounts.set(element, count + 1);
	element.setAttribute(dataAttribute, 'true');

	return once(() => {
		const nextCount = (usageCounts.get(element) ?? 0) - 1;
		if (nextCount > 0) {
			usageCounts.set(element, nextCount);
			return;
		}
		usageCounts.delete(element);
		element.removeAttribute(dataAttribute);
	});
}
