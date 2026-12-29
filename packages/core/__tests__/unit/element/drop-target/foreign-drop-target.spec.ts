import { fireEvent } from '@testing-library/dom';

import { combine } from '../../../../src/entry-point/combine';
import {
	draggable,
	dropTargetForElements,
} from '../../../../src/entry-point/element/adapter';
import { appendToBody, getElements, reset } from '../../_util';

afterEach(reset);

it('should continue searching ancestors when encountering a foreign drop target element', () => {
	const [draggableEl, parentDropTarget, foreignChild] = getElements('div');
	// Simulate an element carrying the drop target attribute from another core instance
	foreignChild.setAttribute('data-drop-target-for-element', 'true');
	parentDropTarget.appendChild(foreignChild);

	const ordered: string[] = [];

	const cleanup = combine(
		appendToBody(draggableEl, parentDropTarget),
		draggable({
			element: draggableEl,
		}),
		dropTargetForElements({
			element: parentDropTarget,
			onDragEnter: () => ordered.push('parent:enter'),
			onDrop: () => ordered.push('parent:drop'),
		}),
	);

	fireEvent.dragStart(draggableEl);
	// @ts-expect-error - raf-stub
	requestAnimationFrame.step();

	fireEvent.dragEnter(foreignChild);
	fireEvent.drop(foreignChild);

	expect(ordered).toEqual(['parent:enter', 'parent:drop']);

	cleanup();
});
