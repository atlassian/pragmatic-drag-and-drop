import { fireEvent } from '@testing-library/dom';

import { draggable } from '../../../src/adapter/element-adapter';
import { combine } from '../../../src/public-utils/combine';
import { appendToBody, getElements, reset } from '../_util';

afterEach(reset);

test('an error in "dragstart" will cause a "dragend" which will cancel the drag', () => {
	const [draggableEl] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(draggableEl),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => ordered.push('start'),
			onDrop: () => ordered.push('drop'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);

	// simulating an error in "dragstart"
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnd(draggableEl);

	expect(ordered).toEqual(['start', 'drop']);

	cleanup();
});
