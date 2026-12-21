import type { CleanupFn } from '@atlaskit/pragmatic-drag-and-drop/internal-types';

export const dataAttribute = 'data-auto-scrollable';
export const selector: '[data-auto-scrollable="true"]' = `[${dataAttribute}="true"]`;

export function addScrollableAttribute(element: Element): CleanupFn {
	element.setAttribute(dataAttribute, 'true');
	return () => element.removeAttribute(dataAttribute);
}
