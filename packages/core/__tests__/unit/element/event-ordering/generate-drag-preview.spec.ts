import { fireEvent } from '@testing-library/dom';

import {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, reset } from '../../_util';

afterEach(reset);

it('should notify the source draggable, drop targets in bubble order, then monitors in bind order', () => {
	const [draggableEl, child, parent] = getBubbleOrderedTree();
	// @ts-expect-error - TS18048/TS2345 - Value may be undefined.
	child.appendChild(draggableEl);
	// @ts-expect-error - TS18048/TS2345 - Value may be undefined.
	parent.appendChild(child);
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor1'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: parent,
			onGenerateDragPreview: () => ordered.push('parent'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onGenerateDragPreview: () => ordered.push('draggable'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: child,
			onGenerateDragPreview: () => ordered.push('child'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor2'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);

	expect(ordered).toEqual([
		// draggable source
		'draggable',
		// bubble ordered drop targets
		'child',
		'parent',
		// monitors ordered in bind order
		'monitor1',
		'monitor2',
	]);

	cleanup();
});
