// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import type { ContextId } from 'react-beautiful-dnd';

import { attributes } from './attributes';
import { findElement } from './find-element';

export function findPlaceholder(contextId: ContextId): HTMLElement | null {
	return findElement({
		attribute: attributes.placeholder.contextId,
		value: contextId,
	});
}
