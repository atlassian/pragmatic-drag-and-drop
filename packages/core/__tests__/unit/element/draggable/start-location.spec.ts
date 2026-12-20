import { draggable, dropTargetForElements } from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, getElements, reset, userEvent } from '../../_util';

afterEach(reset);

test('scenario: [] (lifting outside a drop target)', () => {
	const [draggableEl] = getElements('div');
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(draggableEl),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => ordered.push('draggable:start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(draggableEl);

	expect(ordered).toEqual(['draggable:start']);

	cleanup();
});

test('scenario: [B, A] (lifting inside drop targets)', () => {
	const [draggableEl, B, A] = getBubbleOrderedTree();
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => ordered.push('draggable:start'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragStart: () => ordered.push('a:start'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: B,
			onDragStart: () => ordered.push('b:start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(draggableEl);

	expect(ordered).toEqual(['draggable:start', 'b:start', 'a:start']);

	cleanup();
});
