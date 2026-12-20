import {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from '../../../src/adapter/element-adapter';
import { combine } from '../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, getElements, reset, userEvent } from '../_util';

afterEach(reset);

test('changing a drop target during a drop', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	// @ts-expect-error - TS2345 - Value may be undefined.
	const removeFromBody = appendToBody(A);
	const cleanupDropTarget1 = dropTargetForElements({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
		onDragStart: () => ordered.push('dropTarget1:start'),
		onDrop: () => ordered.push('dropTarget1:drop'),
	});
	const cleanupMonitor = monitorForElements({
		onDragStart: () => ordered.push('monitor:start'),
		onDrop: () => ordered.push('monitor:drop'),
	});
	let cleanupDropTarget2: () => void = () => {};
	const cleanupDraggable = draggable({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
		onDragStart: () => ordered.push('draggable:start'),
		onDrop: () => {
			ordered.push('draggable:drop');
			ordered.push('changing drop target');
			cleanupDropTarget1();
			// This new drop target will be treated as the original drop target
			// as they are both created on the same element (the unique key)
			cleanupDropTarget2 = dropTargetForElements({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				onDragStart: () => ordered.push('dropTarget2:start'),
				onDrop: () => ordered.push('dropTarget2:drop'),
			});
		},
	});

	// start drag [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);

	expect(ordered).toEqual(['draggable:start', 'dropTarget1:start', 'monitor:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);

	expect(ordered).toEqual([
		'draggable:drop',
		'changing drop target',
		'dropTarget2:drop',
		'monitor:drop',
	]);

	cleanupDraggable();
	cleanupDropTarget1();
	cleanupDropTarget2();
	cleanupMonitor();
	removeFromBody();
});

test('removing a drop target during a drop', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	// @ts-expect-error - TS2345 - Value may be undefined.
	const removeFromBody = appendToBody(A);
	const cleanupMonitor = monitorForElements({
		onDragStart: () => ordered.push('monitor:start'),
		onDrop: () => ordered.push('monitor:drop'),
	});
	const cleanupDraggable = draggable({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
		onDragStart: () => ordered.push('draggable:start'),
		onDrop: () => {
			ordered.push('draggable:drop');
			cleanupDropTarget();
		},
	});
	const cleanupDropTarget = combine(
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragStart: () => ordered.push('dropTarget:start'),
			onDrop: () => ordered.push('dropTarget:drop'),
		}),
		() => ordered.push('cleanup drop target'),
	);

	// start drag [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);

	expect(ordered).toEqual(['draggable:start', 'dropTarget:start', 'monitor:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);

	expect(ordered).toEqual(['draggable:drop', 'cleanup drop target', 'monitor:drop']);

	cleanupDraggable();
	cleanupDropTarget();
	cleanupMonitor();
	removeFromBody();
});

test('changing a parent drop target during a drop', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	// @ts-expect-error - TS2345 - Value may be undefined.
	const removeFromBody = appendToBody(A);
	const cleanupMonitor = monitorForElements({
		onDragStart: () => ordered.push('monitor:start'),
		onDrop: () => ordered.push('monitor:drop'),
	});
	const cleanupDropTarget1 = dropTargetForElements({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
		onDragStart: () => ordered.push('dropTarget1:start'),
		onDrop: () => ordered.push('dropTarget1:drop'),
	});
	let cleanupDropTarget2: () => void = () => {};
	const cleanupDraggable = draggable({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: draggableEl,
		onDragStart: () => ordered.push('draggable:start'),
		onDrop: () => {
			ordered.push('draggable:drop');
			ordered.push('changing drop target');
			cleanupDropTarget1();
			// This new drop target will be treated as the original drop target
			// as they are both created on the same element (the unique key)
			cleanupDropTarget2 = dropTargetForElements({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				onDragStart: () => ordered.push('dropTarget2:start'),
				onDrop: () => ordered.push('dropTarget2:drop'),
			});
		},
	});

	// start drag in [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(draggableEl);

	expect(ordered).toEqual(['draggable:start', 'dropTarget1:start', 'monitor:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);

	expect(ordered).toEqual([
		'draggable:drop',
		'changing drop target',
		'dropTarget2:drop',
		'monitor:drop',
	]);

	cleanupDraggable();
	cleanupDropTarget1();
	cleanupDropTarget2();
	cleanupMonitor();
	removeFromBody();
});

test('removing a parent drop target during a drop', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	// @ts-expect-error - TS2345 - Value may be undefined.
	const removeFromBody = appendToBody(A);
	const cleanupMonitor = monitorForElements({
		onDragStart: () => ordered.push('monitor:start'),
		onDrop: () => ordered.push('monitor:drop'),
	});
	const cleanupDraggable = draggable({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: draggableEl,
		onDragStart: () => ordered.push('draggable:start'),
		onDrop: () => {
			ordered.push('draggable:drop');
			cleanupDropTarget();
		},
	});
	const cleanupDropTarget = combine(
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragStart: () => ordered.push('dropTarget:start'),
			onDrop: () => ordered.push('dropTarget:drop'),
		}),
		() => ordered.push('cleanup drop target'),
	);

	// start drag in [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(draggableEl);

	expect(ordered).toEqual(['draggable:start', 'dropTarget:start', 'monitor:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);

	expect(ordered).toEqual(['draggable:drop', 'cleanup drop target', 'monitor:drop']);

	cleanupDraggable();
	cleanupDropTarget();
	cleanupMonitor();
	removeFromBody();
});
