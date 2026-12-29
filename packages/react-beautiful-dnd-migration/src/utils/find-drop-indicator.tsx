import { customAttributes } from './attributes';
import { findElement } from './find-element';

export function findDropIndicator(contextId?: string): HTMLElement | null {
	return findElement({
		attribute: customAttributes.dropIndicator,
		value: contextId,
	});
}
