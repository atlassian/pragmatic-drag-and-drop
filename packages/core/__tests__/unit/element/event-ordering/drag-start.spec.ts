import { fireEvent } from '@testing-library/dom';

import {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, reset } from '../../_util';

afterEach(reset);

test('should notify the source draggable, drop targets in bubble order, then monitors in bind order', () => {
	const [draggableEl, child, parent] = getBubbleOrderedTree();
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		monitorForElements({
			onDragStart: () => ordered.push('monitor1'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: parent,
			onDragStart: () => ordered.push('parent:start'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => ordered.push('draggable'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: child,
			onDragStart: () => ordered.push('child:start'),
		}),
		monitorForElements({
			onDragStart: () => ordered.push('monitor2'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);

	// dragStart fires after an animation frame
	expect(ordered).toEqual([]);

	// @ts-ignore
	requestAnimationFrame.step();

	expect(ordered).toEqual([
		// draggable source
		'draggable',
		// bubble ordered drop targets
		'child:start',
		'parent:start',
		// monitors ordered in bind order
		'monitor1',
		'monitor2',
	]);

	cleanup();
});
