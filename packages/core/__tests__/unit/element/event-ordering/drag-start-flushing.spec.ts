import { fireEvent } from '@testing-library/dom';
import { bind } from 'bind-event-listener';

import { draggable, dropTargetForElements } from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, getDefaultInput, reset, userEvent } from '../../_util';

afterEach(reset);

test('scenario:start flushed by a drop', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrop: () => ordered.push('a:drop'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDragEnter: () => ordered.push('a:enter'),
			onDragLeave: () => ordered.push('a:leave'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
			onDrag: () => ordered.push('draggable:drag'),
			onDropTargetChange: () => ordered.push('draggable:change'),
		}),
	);

	// start a lift
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);
	// 'start' event is still pending until the next animation frame
	expect(ordered).toEqual(['draggable:preview', 'a:preview']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);
	expect(ordered).toEqual([
		// start event flushed
		'draggable:start',
		'a:start',
		// drop event
		'draggable:drop',
		'a:drop',
	]);

	cleanup();
});

test('scenario:start flushed by a cancel', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrop: () => ordered.push('a:drop'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDragEnter: () => ordered.push('a:enter'),
			onDragLeave: () => ordered.push('a:leave'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
			onDrag: () => ordered.push('draggable:drag'),
			onDropTargetChange: () => ordered.push('draggable:change'),
		}),
	);

	// start a lift
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);
	// 'start' event is still pending until the next animation frame
	expect(ordered).toEqual(['draggable:preview', 'a:preview']);
	ordered.length = 0;

	userEvent.cancel();
	expect(ordered).toEqual([
		// start event flushed
		'draggable:start',
		'a:start',
		// leaving A caused by cancel
		'draggable:change',
		'a:change',
		'a:leave',
		// drop event (won't be dropped in A)
		'draggable:drop',
	]);

	cleanup();
});

test('scenario:start flushed by a drop target change', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrop: () => ordered.push('a:drop'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDragEnter: () => ordered.push('a:enter'),
			onDragLeave: () => ordered.push('a:leave'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
			onDrag: () => ordered.push('draggable:drag'),
			onDropTargetChange: () => ordered.push('draggable:change'),
		}),
	);

	// start a lift
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);
	// 'start' event is still pending until the next animation frame
	expect(ordered).toEqual(['draggable:preview', 'a:preview']);
	ordered.length = 0;

	// [A] => []
	fireEvent.dragEnter(document.body);

	expect(ordered).toEqual([
		// start event flushed
		'draggable:start',
		'a:start',
		// leaving A
		'draggable:change',
		'a:change',
		'a:leave',
	]);
	ordered.length = 0;

	// [] -> cancel
	fireEvent.dragEnd(document.body);
	expect(ordered).toEqual(['draggable:drop']);

	cleanup();
});

test('scenario:start flushed by a (throttled) drag', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrop: () => ordered.push('a:drop'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDragEnter: () => ordered.push('a:enter'),
			onDragLeave: () => ordered.push('a:leave'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
			onDrag: () => ordered.push('draggable:drag'),
			onDropTargetChange: () => ordered.push('draggable:change'),
		}),
	);

	// start a lift
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);
	// 'start' event is still pending until the next animation frame
	expect(ordered).toEqual(['draggable:preview', 'a:preview']);
	ordered.length = 0;

	// continuing to drag over A
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A, getDefaultInput({ clientX: 10 }));
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A, getDefaultInput({ clientX: 11 }));
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A, getDefaultInput({ clientX: 12 }));

	// no immediate impact because drag events are throttled into the next frame
	expect(ordered).toEqual([]);

	// @ts-ignore
	requestAnimationFrame.step();

	expect(ordered).toEqual([
		// start flushed
		'draggable:start',
		'a:start',
		// single drag event
		'draggable:drag',
		'a:drag',
	]);
	ordered.length = 0;

	// [A] -> drop
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);
	expect(ordered).toEqual(['draggable:drop', 'a:drop']);

	cleanup();
});

test('scenario:start flushed once even if onDragStart throws', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	let startCount = 0;
	const errors: Error[] = [];

	const cleanup = combine(
		bind(window, {
			type: 'error',
			listener(event: ErrorEvent) {
				event.preventDefault();
				errors.push(event.error);
			},
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => {
				startCount++;
				throw new Error('onDragStart error');
			},
		}),
	);

	// start a lift (onDragStart is scheduled for next animation frame)
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl);

	// Leaving A flushes onDragStart synchronously, which throws
	fireEvent.dragEnter(document.body);
	expect(startCount).toBe(1);
	expect(errors).toHaveLength(1);

	// Subsequent drop must NOT invoke onDragStart a second time
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);
	expect(startCount).toBe(1);

	cleanup();
});
