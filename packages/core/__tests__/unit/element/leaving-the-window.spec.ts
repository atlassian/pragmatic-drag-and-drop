import { fireEvent } from '@testing-library/dom';

import { draggable, dropTargetForElements } from '../../../src/adapter/element-adapter';
import { combine } from '../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, reset, userEvent } from '../_util';

afterEach(reset);

[true, false].forEach((isSticky) => {
	it(`should clear drop targets when leaving the window (Sticky: ${isSticky})`, () => {
		const [draggableEl, A] = getBubbleOrderedTree();
		// @ts-expect-error - TS18048 - Value may be undefined.
		A.id = 'A';
		const ordered: string[] = [];

		const cleanup = combine(
			// @ts-expect-error - TS2345 - Value may be undefined.
			appendToBody(A),
			draggable({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
				onDragStart: () => ordered.push('draggable:start'),
				onDropTargetChange: () => ordered.push('draggable:update'),
			}),
			dropTargetForElements({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				getIsSticky: () => isSticky,
				onDragStart: () => ordered.push('a:start'),
				onDropTargetChange: () => ordered.push('a:update'),
				onDragLeave: () => ordered.push('a:leave'),
				onDragEnter: () => ordered.push('a:enter'),
			}),
		);

		// @ts-expect-error - TS2345 - Value may be undefined.
		userEvent.lift(draggableEl);
		expect(ordered).toEqual(['draggable:start', 'a:start']);
		ordered.length = 0;

		fireEvent.dragLeave(document.body, { relatedTarget: null });

		expect(ordered).toEqual(['draggable:update', 'a:update', 'a:leave']);

		cleanup();
	});
});
